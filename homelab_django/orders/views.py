from django.conf import settings
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.http import Http404
from django.shortcuts import get_object_or_404, redirect, render
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.http import require_POST

from catalog.models import LabPrice, Package, Service
from core.models import Notification

from .cart import Cart
from .coupons import CouponError, check_coupon
from .forms import CheckoutForm, PrescriptionForm, TrackOrderForm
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
    back_url = request.POST.get("back")
    if not (back_url and url_has_allowed_host_and_scheme(back_url, allowed_hosts={request.get_host()},
                                                         require_https=request.is_secure())):
        back_url = service.get_absolute_url()
    back = redirect(back_url)
    lab_id = request.POST.get("lab", "")
    lab_id = int(lab_id) if lab_id.isdigit() else None
    if lab_id and not LabPrice.objects.filter(service=service, lab_id=lab_id).exists():
        lab_id = None
    cart = Cart(request)
    package = cart.active_package()
    in_package = package and package.services.filter(pk=service.pk).exists()
    if package and not in_package and not LabPrice.objects.filter(service=service, lab=package.lab).exists():
        # একটি অর্ডার একটিই ল্যাবে যায়; প্যাকেজের ল্যাবে এই টেস্ট না থাকলে চেকআউট আটকে যেত
        messages.error(request, f"{service.name} {package.lab.name}-এ হয় না। কার্টে {package.lab.name}-এর প্যাকেজ "
                                f"আছে, আর একটি অর্ডারের সব টেস্ট একই ল্যাবে হয়। এই টেস্টের জন্য প্যাকেজটি "
                                f"সরিয়ে দিন, বা আলাদা অর্ডার করুন।")
        return back
    result = cart.add_service(service.pk, lab_id)
    if result == "in_package":
        messages.info(request, f"{service.name} আপনার কার্টের প্যাকেজেই আছে, তাই আলাদা করে যোগ করা হয়নি।")
    elif result == "already":
        messages.info(request, f"{service.name} আগে থেকেই কার্টে আছে।")
    else:
        messages.success(request, f"{service.name} কার্টে যোগ হয়েছে।")
        if lab_id and package and lab_id != package.lab_id:
            messages.info(request, f"কার্টে {package.lab.name}-এর প্যাকেজ আছে, তাই এই টেস্টও "
                                   f"{package.lab.name}-এ হবে।")
    if request.POST.get("then") == "checkout":
        return redirect("orders:cart")
    return back


@require_POST
def cart_remove_service(request, service_id):
    Cart(request).remove_service(service_id)
    return redirect("orders:cart")


@require_POST
def cart_add_package(request, package_id):
    package = get_object_or_404(Package.objects.active(), pk=package_id)
    covered, not_at_lab, lab_changed = Cart(request).set_package(package)
    messages.success(request, f"{package.name} কার্টে যোগ হয়েছে।")
    if covered:
        messages.info(request, f"{_names(covered)} প্যাকেজেই আছে, তাই আলাদা লিস্ট থেকে সরানো হয়েছে "
                               f"(দাম দুবার ধরা হবে না)। প্যাকেজ সরালে এগুলো আবার কার্টে ফিরে আসবে।")
    if not_at_lab:
        messages.error(request, f"{_names(not_at_lab)} {package.lab.name}-এ হয় না। একটি অর্ডারের সব টেস্ট একই "
                                f"ল্যাবে হয়, তাই অর্ডারের আগে এগুলো কার্ট থেকে সরান, বা প্যাকেজটি সরান।")
    if lab_changed:
        messages.info(request, f"প্যাকেজটি {package.lab.name}-এর, তাই কার্টের বাকি টেস্টের ল্যাবও "
                               f"{package.lab.name} করা হয়েছে। দাম কার্টে দেখে নিন।")
    return redirect("orders:cart")


@require_POST
def cart_remove_package(request):
    restored = Cart(request).remove_package()
    if restored:
        messages.info(request, f"প্যাকেজ সরানো হয়েছে। {_names(restored)} আবার কার্টে ফিরে এসেছে; "
                               f"না লাগলে সরিয়ে দিন।")
    return redirect("orders:cart")


def _names(service_ids):
    return ", ".join(Service.objects.filter(pk__in=service_ids).order_by("name").values_list("name", flat=True))


@require_POST
def cart_set_lab(request):
    lab = request.POST.get("lab")
    if lab and lab.isdigit():
        Cart(request).set_lab(int(lab))
    return redirect("orders:cart")


@require_POST
def cart_coupon(request):
    cart = Cart(request)
    code = request.POST.get("code", "").strip()
    if request.POST.get("remove") or not code:
        cart.set_coupon(None)
        return redirect("orders:cart")
    try:
        check_coupon(code, request.user, cart.summary()["subtotal"])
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
    cart.active_package()  # বন্ধ হয়ে যাওয়া প্যাকেজ আগে সরাই, নইলে খালি অর্ডার তৈরি হতে পারত
    if cart.is_empty:
        messages.info(request, "কার্ট খালি। আগে টেস্ট বা প্যাকেজ বেছে নিন।")
        return redirect("catalog:service_list")

    user = request.user
    initial = {"patient_name": user.name, "contact_no": user.phone, "email": user.email,
               "address": user.address, "gender": user.gender, "coupon_code": cart.data.get("coupon") or ""}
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
                coupon, coupon_discount = check_coupon(code, user, summary["subtotal"])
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
    orders = Order.objects.filter(customer=request.user).select_related("lab")
    return render(request, "orders/my_orders.html", {"orders": orders})


def _can_view(request, order):
    if request.user.is_authenticated and (request.user.is_staff or order.customer_id == request.user.pk):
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
    ("sample-collected", "স্যাম্পল সংগৃহীত"), ("processing", "ল্যাবে"), ("report-delivered", "রিপোর্ট প্রস্তুত"),
]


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
        order = Order.objects.filter(order_id=form.cleaned_data["order_id"].strip(),
                                     contact_no=form.cleaned_data["contact_no"]).first()
        if order:
            tracked = request.session.get("tracked_orders", [])
            if order.order_id not in tracked:
                request.session["tracked_orders"] = (tracked + [order.order_id])[-20:]
            return redirect("orders:order_detail", order_id=order.order_id)
        form.add_error(None, "এই আইডি ও মোবাইল নম্বরে কোনো অর্ডার পাওয়া যায়নি।")
    return render(request, "orders/track.html", {"form": form})


# ---------------------------------------------------------------- প্রেসক্রিপশন
def upload_prescription(request):
    initial = {}
    if request.user.is_authenticated:
        initial = {"name": request.user.name, "contact_no": request.user.phone}
    form = PrescriptionForm(request.POST or None, request.FILES or None, initial=initial)
    if request.method == "POST" and form.is_valid():
        p = form.save(commit=False)
        if request.user.is_authenticated:
            p.customer = p.created_by = request.user
        p.save()
        Notification.objects.create(message=f"নতুন প্রেসক্রিপশন: {p.name} ({p.contact_no})",
                                    link="/staff/prescriptions/",
                                    audience=Notification.Audience.ADMIN)
        messages.success(request, "প্রেসক্রিপশন পেয়েছি। আমাদের টিম শিগগিরই আপনাকে ফোন করবে।")
        return redirect("orders:upload_prescription")
    return render(request, "orders/upload_prescription.html", {"form": form})
