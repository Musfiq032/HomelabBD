from django.conf import settings
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.db.models import Q
from django.http import Http404
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST

from accounts import throttle
from accounts.permissions import ORDER_VIEW_ROLES, has_role
from catalog.models import Lab, LabPrice, Package, Service
from core.http import clean_id, client_ip, safe_url
from core.models import Notification, Status
from core.templatetags.brand import bn

from .cart import Cart
from .coupons import CouponError, check_coupon, try_coupon
from .forms import MAX_UPLOAD_MB, CheckoutForm, PrescriptionForm, TrackOrderForm
from .models import Order
from .services import create_order_from_cart


# ---------------------------------------------------------------- কার্ট
def cart_detail(request):
    cart = Cart(request)
    summary = cart.summary()
    coupon_discount, coupon_error = 0, None
    if summary["coupon_code"]:
        try:
            _, coupon_discount = check_coupon(summary["coupon_code"], request.user, summary["subtotal"])
        except CouponError as e:
            coupon_error = str(e)
    return render(request, "orders/cart.html", {
        "cart": cart, "s": summary, "coupon_discount": coupon_discount, "coupon_error": coupon_error,
        "grand_total": summary["total_before_coupon"] - coupon_discount,
    })


@require_POST
def cart_add_service(request, service_id):
    service = get_object_or_404(Service.objects.active(), pk=service_id)
    if service.call_only:
        messages.info(request, f"{service.name}-এর নমুনা বাসায় নেওয়া যায় কি না আগে জানতে হবে। বুক করতে কল করুন: {settings.SITE_PHONE}")
        return redirect(service.get_absolute_url())
    lab_id = clean_id(request.POST.get("lab"))
    if lab_id and not LabPrice.objects.filter(service=service, lab_id=lab_id).exists():
        lab_id = None
    cart = Cart(request)
    result = cart.add_service(service.pk, lab_id)
    if request.POST.get("day"):
        cart.set_day(request.POST["day"][:10])
    if result == "in_package":
        messages.info(request, f"{service.name} আপনার কার্টের প্যাকেজেই আছে, তাই আলাদা করে যোগ করা হয়নি।")
    else:
        messages.success(request, f"{service.name} কার্টে যোগ হয়েছে।")
        package = cart.summary()["package"]
        if lab_id and package and lab_id != package.lab_id:
            messages.info(request, f"কার্টে {package.lab.name}-এর প্যাকেজ আছে, তাই এই টেস্টও "
                                   f"{package.lab.name}-এ হবে।")
    if request.POST.get("then") == "checkout":
        return redirect("orders:cart")
    return redirect(safe_url(request, request.POST.get("back"), service.get_absolute_url()))


@require_POST
def cart_remove_service(request, service_id):
    Cart(request).remove_service(service_id)
    return redirect("orders:cart")


@require_POST
def cart_add_package(request, package_id):
    package = get_object_or_404(Package.objects.active(), pk=package_id)
    cart = Cart(request)
    before = Package.objects.filter(pk=cart.data["package"]).exclude(pk=package.pk).first()
    removed, lab_changed = cart.set_package(package)
    if request.POST.get("day"):
        cart.set_day(request.POST["day"][:10])
    messages.success(request, f"{package.name} কার্টে যোগ হয়েছে।")
    if before:
        messages.info(request, f"এক অর্ডারে একটি প্যাকেজ নেওয়া যায়, তাই আগের {before.name} সরিয়ে দেওয়া হয়েছে।")
    if removed:
        names = ", ".join(Service.objects.filter(pk__in=removed).order_by("name").values_list("name", flat=True))
        messages.info(request, f"{names} প্যাকেজেই আছে, তাই আলাদা লিস্ট থেকে সরিয়ে দেওয়া হয়েছে।")
    if lab_changed:
        messages.info(request, f"প্যাকেজটি {package.lab.name}-এর, তাই কার্টের বাকি টেস্টের ল্যাবও "
                               f"{package.lab.name} করা হয়েছে। দাম কার্টে দেখে নিন।")
    return redirect("orders:cart")


@require_POST
def cart_remove_package(request):
    Cart(request).remove_package()
    return redirect("orders:cart")


@require_POST
def cart_set_lab(request):
    lab = Lab.objects.filter(pk=clean_id(request.POST.get("lab")), status=Status.ACTIVE).first()
    if lab:
        Cart(request).set_lab(lab.pk)
    return redirect("orders:cart")


@require_POST
def cart_coupon(request):
    cart = Cart(request)
    code = request.POST.get("code", "").strip()
    if request.POST.get("remove") or not code:
        cart.set_coupon(None)
        return redirect("orders:cart")
    try:
        try_coupon(request, code, cart.summary()["subtotal"])
    except CouponError as e:
        messages.error(request, str(e))
    else:
        cart.set_coupon(code)
        messages.success(request, "কুপন যোগ হয়েছে।")
    return redirect("orders:cart")


# ---------------------------------------------------------------- চেকআউট
@login_required
def checkout(request):
    cart = Cart(request)
    if cart.is_empty:
        messages.info(request, "কার্ট খালি। আগে টেস্ট বা প্যাকেজ বেছে নিন।")
        return redirect("catalog:service_list")

    user = request.user
    initial = {"patient_name": user.name, "contact_no": user.phone, "email": user.email,
               "address": user.address, "gender": user.gender, "coupon_code": cart.data.get("coupon") or "",
               "sample_collection_date": cart.day}
    form = CheckoutForm(request.POST or None, initial=initial)
    report_mode = request.POST.get("report_mode", Order.ReportMode.SOFT)
    summary = cart.summary(report_mode=report_mode)
    if summary["missing"]:
        messages.error(request, "কিছু টেস্ট বেছে নেওয়া ল্যাবে নেই। কার্টে গিয়ে ল্যাব বদলান বা টেস্টগুলো সরান।")
        return redirect("orders:cart")

    coupon, coupon_discount = None, 0
    if request.method == "POST" and form.is_valid():
        code = form.cleaned_data.get("coupon_code")
        if code:
            try:
                coupon, coupon_discount = try_coupon(request, code, summary["subtotal"])
            except CouponError as e:
                form.add_error("coupon_code", str(e))
        if not form.errors:
            order = create_order_from_cart(form=form, summary=summary, user=user, coupon=coupon,
                                           coupon_discount=coupon_discount)
            cart.clear()
            messages.success(request, f"আপনার অর্ডার #{order.order_id} গ্রহণ করা হয়েছে। আমরা শিগগিরই ফোন করে নিশ্চিত করব।")
            return redirect("orders:order_detail", order_id=order.order_id)
    elif cart.data.get("coupon"):
        try:
            coupon, coupon_discount = check_coupon(cart.data["coupon"], user, summary["subtotal"])
        except CouponError:
            pass

    return render(request, "orders/checkout.html", {
        "form": form, "s": summary, "coupon_discount": coupon_discount,
        "grand_total": summary["total_before_coupon"] - coupon_discount,
    })


# ---------------------------------------------------------------- আমার অর্ডার
@login_required
def my_orders(request):
    from accounts.overview import patients, user_orders  # ওই ফাইল এখান থেকে ধাপের তালিকা নেয়

    orders = user_orders(request.user)
    return render(request, "orders/my_orders.html", {"orders": orders, "patients": patients(orders)})


@login_required
@require_POST
def order_again(request, order_id):
    """পুরনো অর্ডারের টেস্ট ও প্যাকেজ আজকের দামে কার্টে তোলে। যেগুলো এখন আর নেওয়া হয় না সেগুলো বাদ যায়।"""
    order = get_object_or_404(Order, order_id=order_id, customer=request.user)
    cart = Cart(request)
    package = Package.objects.active().filter(pk=order.package_id).first()
    if package:
        cart.set_package(package)
    wanted = list(order.items.values_list("service_id", flat=True))
    active = set(Service.objects.active().filter(pk__in=wanted).values_list("pk", flat=True))
    for pk in wanted:
        if pk in active:
            cart.add_service(pk, order.lab_id if order.lab.status == "active" else None)
    if not active and not package:
        messages.error(request, "এই অর্ডারের টেস্টগুলো এখন আর নেওয়া হয় না। তালিকা থেকে নতুন করে বেছে নিন।")
        return redirect("catalog:service_list")
    messages.success(request, "আগের অর্ডারের টেস্টগুলো কার্টে যোগ হয়েছে। দাম আজকের হিসাবে।")
    missing = len(set(wanted) - active)
    if missing:
        messages.info(request, f"{bn(missing)}টি টেস্ট এখন আর নেওয়া হয় না, তাই সেগুলো বাদ গেছে।")
    return redirect("orders:cart")


def _can_view(request, order):
    if request.user.is_authenticated and order.customer_id == request.user.pk:
        return True
    if has_role(request.user, ORDER_VIEW_ROLES):
        return True
    return order.order_id in request.session.get("tracked_orders", [])


def order_detail(request, order_id):
    order = get_object_or_404(Order.objects.select_related("lab", "thana", "package"), order_id=order_id)
    if not _can_view(request, order):
        raise Http404
    return render(request, "orders/order_detail.html", {
        "order": order, "items": order.items.select_related("service"),
        "reports": order.reports.prefetch_related("services"), "retention_days": settings.REPORT_RETENTION_DAYS,
        "steps": ORDER_STEPS, "step_index": _step_index(order.status),
    })


ORDER_STEPS = [
    ("pending", "অর্ডার গ্রহণ"), ("confirmed", "নিশ্চিত"), ("assigned-provider", "সংগ্রহকারী নির্ধারিত"),
    ("sample-collected", "নমুনা সংগৃহীত"), ("processing", "ল্যাবে"), ("report-delivered", "রিপোর্ট প্রস্তুত"),
]


# "রিপোর্ট খুঁজুন" পেজে প্রতিটি ধাপের মানে
STEP_NOTES = {
    "pending": "আপনার অর্ডার আমরা পেয়েছি। টিম সেটি দেখছে।",
    "confirmed": "ফোনে কথা বলে টেস্ট, ঠিকানা ও সময় ঠিক হয়েছে।",
    "assigned-provider": "কে নমুনা নিতে যাবেন তা ঠিক হয়েছে।",
    "sample-collected": "আপনার বাসা থেকে নমুনা নেওয়া হয়েছে।",
    "processing": "আপনার বেছে নেওয়া ল্যাবে পরীক্ষা চলছে।",
    "report-delivered": "রিপোর্ট নামানোর বাটন অর্ডারের পেজে এসে গেছে।",
}


def _step_index(status):
    keys = [k for k, _ in ORDER_STEPS]
    if status == "complete":
        return len(keys)
    return keys.index(status) if status in keys else -1


def track_order(request):
    """অর্ডার আইডি + মোবাইল নম্বর দিয়ে লগইন ছাড়াই অর্ডারের অবস্থা দেখা (পুরনো /report-login)।"""
    data = request.POST or (request.GET if "contact_no" in request.GET else None)
    # SMS-এর লিংকে শুধু ?order_id= থাকে; তখন ফর্মে আইডি বসিয়ে মোবাইল নম্বর চাওয়া হয়
    form = TrackOrderForm(data, initial={"order_id": request.GET.get("order_id", "")})
    if form.is_bound and form.is_valid():
        order_id, contact_no = form.cleaned_data["order_id"], form.cleaned_data["contact_no"]
        # অর্ডার আইডি ক্রমিক, তাই কারো ফোন নম্বর জানলে আইডি একে একে বসিয়ে রিপোর্ট বের করা যেত
        limits = {f"track:phone:{contact_no}": 5, f"track:order:{order_id}": 10,
                  **throttle.per_ip("track", client_ip(request), 50)}
        blocked = throttle.is_blocked(limits)
        order = None if blocked else Order.objects.filter(order_id=order_id, contact_no=contact_no).first()
        if order:
            tracked = request.session.get("tracked_orders", [])
            if order.order_id not in tracked:
                request.session["tracked_orders"] = (tracked + [order.order_id])[-20:]
            return redirect("orders:order_detail", order_id=order.order_id)
        if not blocked:
            throttle.record_failure(limits)
        form.add_error(None, throttle.MESSAGE if blocked else "এই আইডি ও মোবাইল নম্বরে কোনো অর্ডার পাওয়া যায়নি।")
    # আগে যেগুলো খুলেছেন বা নিজের অ্যাকাউন্টের অর্ডার: আবার আইডি লিখতে হয় না
    mine = Q(order_id__in=request.session.get("tracked_orders", []))
    if request.user.is_authenticated:
        mine |= Q(customer=request.user)
    recent = list(Order.objects.filter(mine).order_by("-created_at")[:3])
    for o in recent:
        o.step = _step_index(o.status) + 1
    return render(request, "orders/track.html", {
        "form": form, "recent": recent, "steps": [(k, label, STEP_NOTES[k]) for k, label in ORDER_STEPS],
        "retention_days": settings.REPORT_RETENTION_DAYS})


# ---------------------------------------------------------------- প্রেসক্রিপশন
def upload_prescription(request):
    initial = {}
    if request.user.is_authenticated:
        initial = {"name": request.user.name, "contact_no": request.user.phone}
    form = PrescriptionForm(request.POST or None, request.FILES or None, initial=initial)
    if request.method == "POST" and form.is_valid() and not throttle.allow("rx", client_ip(request), 20):
        form.add_error(None, "এই ইন্টারনেট সংযোগ থেকে অনেকগুলো ফাইল এসেছে। এক ঘণ্টা পরে আবার চেষ্টা করুন, বা কল করুন।")
    elif request.method == "POST" and form.is_valid():
        p = form.save(commit=False)
        if request.user.is_authenticated:
            p.customer = p.created_by = request.user
        p.save()
        Notification.objects.create(message=f"নতুন প্রেসক্রিপশন: {p.name} ({p.contact_no})",
                                    link="/staff/prescriptions/",
                                    audience=Notification.Audience.ADMIN)
        request.session["rx_sent"] = {"name": p.name, "phone": p.contact_no}
        return redirect("orders:upload_prescription")
    return render(request, "orders/upload_prescription.html", {
        "form": form, "sent": request.session.pop("rx_sent", None) if request.method == "GET" else None,
        "retention_days": settings.PRESCRIPTION_RETENTION_DAYS, "max_mb": MAX_UPLOAD_MB})
