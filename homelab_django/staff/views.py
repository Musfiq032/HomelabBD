"""স্টাফ প্যানেল (/staff/)। পুরনো Next.js-এর (admin)/user/* পেজগুলোর কাজ।

Django Admin (/office/) সব ডাটা যোগ/বদলের জন্য থাকছে। এই প্যানেলটা প্রতিদিনের কাজের জন্য:
অর্ডার দেখা, ফোনের অর্ডার নেওয়া, পেমেন্ট, সংগ্রহকারী পাঠানো, ইনভয়েস প্রিন্ট।
"""
from datetime import timedelta
from urllib.parse import urlencode

from django.contrib import messages
from django.core.paginator import Paginator
from django.db.models import Count, Q, Sum
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from django.views.decorators.http import require_POST

from accounts.models import User
from core.dates import day_start, in_days
from core.models import Notification
from orders.cart import setting_amount
from orders.models import Order, OrderStatus, Payment, Prescription, ProviderAssignment
from orders.services import build_summary, create_order_from_cart
from orders.workflow import (WorkflowError, add_payment, add_refund, assign_provider, cancel_order,
                             complete_assignment, pay_provider, set_status)
from reports.forms import DispatchForm, ReportUploadForm
from reports.models import Report
from reports.services import (awaiting_reports, delete_report, dispatch_report, dispatched, ready_undispatched,
                              upload_report)

from .decorators import provider_or_staff_required, staff_required
from .forms import AssignForm, CancelForm, OrderFilterForm, PaymentForm, RefundForm, StaffOrderForm, StatusForm


def staff_notifications(user):
    """এই স্টাফ যেসব নোটিফিকেশন দেখবেন: সবার জন্য, স্টাফদের জন্য, আর তাঁর নিজের।"""
    q = Q(audience=Notification.Audience.ALL) | Q(user=user)
    if user.is_staff:
        q |= Q(audience=Notification.Audience.ADMIN)
    return Notification.objects.filter(q)


# ---------------------------------------------------------------- ড্যাশবোর্ড
@staff_required
def dashboard(request):
    today = timezone.localdate()
    month_start = today.replace(day=1)
    live = Order.objects.exclude(status=OrderStatus.CANCELED)
    stats = {
        "new_today": Order.objects.filter(**in_days("created_at", today)).count(),
        "pending": live.filter(status=OrderStatus.PENDING).count(),
        "collect_today": live.filter(sample_collection_date=today,
                                     status__in=[OrderStatus.PENDING, OrderStatus.CONFIRMED,
                                                 OrderStatus.ASSIGNED]).count(),
        "processing": live.filter(status__in=[OrderStatus.COLLECTED, OrderStatus.PROCESSING]).count(),
        "due_total": live.aggregate(t=Sum("due"))["t"] or 0,
        "month_received": Payment.objects.filter(created_at__gte=day_start(month_start)).aggregate(
            t=Sum("amount"))["t"] or 0,
        "month_orders": live.filter(created_at__gte=day_start(month_start)).count(),
        "prescriptions": Prescription.objects.filter(status=Prescription.Status.PENDING).count(),
        "reports_ready": ready_undispatched().count(),
    }
    return render(request, "staff/dashboard.html", {
        "stats": stats,
        "today_orders": live.filter(sample_collection_date=today).select_related("lab").order_by("time_slot"),
        "recent": Order.objects.select_related("lab")[:8],
        "notifications": staff_notifications(request.user)[:8],
    })


# ---------------------------------------------------------------- অর্ডার তালিকা
@staff_required
def order_list(request):
    form = OrderFilterForm(request.GET or None)
    orders = Order.objects.select_related("lab", "thana")
    if form.is_valid():
        d = form.cleaned_data
        if d["q"]:
            orders = orders.filter(Q(order_id__icontains=d["q"]) | Q(patient_name__icontains=d["q"])
                                   | Q(contact_no__icontains=d["q"]))
        if d["status"]:
            orders = orders.filter(status=d["status"])
        if d["date"]:
            orders = orders.filter(sample_collection_date=d["date"])
        if d["due"]:
            orders = orders.filter(due__gt=0).exclude(status=OrderStatus.CANCELED)
    counts = dict(Order.objects.values_list("status").annotate(n=Count("id")))
    params = request.GET.copy()
    params.pop("page", None)
    return render(request, "staff/order_list.html", {
        "form": form, "page_obj": Paginator(orders, 30).get_page(request.GET.get("page")),
        "querystring": (params.urlencode() + "&") if params else "",
        "status_tabs": [(k, v, counts.get(k, 0)) for k, v in OrderStatus.choices],
    })


# ---------------------------------------------------------------- অর্ডারের বিস্তারিত ও কাজ
ACTIONS = {
    "status": StatusForm, "cancel": CancelForm, "payment": PaymentForm, "refund": RefundForm, "assign": AssignForm,
    "report": ReportUploadForm, "dispatch": DispatchForm,
}


@staff_required
def order_detail(request, order_id):
    order = get_object_or_404(Order.objects.select_related("lab", "thana", "district", "package", "customer",
                                                           "coupon", "created_by"), order_id=order_id)
    action = request.POST.get("action")
    forms = {name: cls(prefix=name) for name, cls in ACTIONS.items() if name != "report"}
    forms["report"] = ReportUploadForm(prefix="report", order=order)
    forms["assign"] = AssignForm(prefix="assign", initial={
        "date": order.sample_collection_date or timezone.localdate(), "time_slot": order.time_slot,
        "amount": setting_amount("Provider fee", "0")})
    forms["status"] = StatusForm(prefix="status", initial={"status": order.status})
    forms["payment"] = PaymentForm(prefix="payment", initial={"amount": order.due})

    if request.method == "POST" and action == "report_delete":
        report = get_object_or_404(Report, pk=request.POST.get("report"), order=order)
        delete_report(report, request.user)
        messages.success(request, "রিপোর্ট ফাইল মুছে ফেলা হয়েছে।")
        return redirect("staff:order_detail", order_id=order.order_id)

    if request.method == "POST" and action in ACTIONS:
        if action == "report":
            form = ReportUploadForm(request.POST, request.FILES, prefix=action, order=order)
        else:
            form = ACTIONS[action](request.POST, prefix=action)
        forms[action] = form
        if form.is_valid():
            d = form.cleaned_data
            try:
                if action == "status":
                    set_status(order, d["status"], request.user, d["note"])
                    msg = "অবস্থা বদলানো হয়েছে।"
                elif action == "cancel":
                    cancel_order(order, request.user, d["reason"])
                    msg = "অর্ডার বাতিল হয়েছে।"
                elif action == "payment":
                    add_payment(order, request.user, d["amount"], d["method"], d.get("extra_discount") or 0,
                                d["note"])
                    msg = "পেমেন্ট যোগ হয়েছে।"
                elif action == "refund":
                    add_refund(order, request.user, d["amount"], d["method"], d["note"])
                    msg = "রিফান্ড যোগ হয়েছে।"
                elif action == "assign":
                    assign_provider(order, request.user, d["provider"], d["date"], d["time_slot"], d["amount"])
                    msg = f"{d['provider'].name}-কে দেওয়া হয়েছে।"
                elif action == "report":
                    upload_report(order, request.user, d["file"], d["services"])
                    msg = "রিপোর্ট আপলোড হয়েছে। গ্রাহকের কাছে পাঠানো হলে 'রিপোর্ট পাঠান' দিয়ে চিহ্নিত করুন।"
                else:
                    dispatch_report(order, request.user, d["method"], d["note"], d["sms"])
                    msg = "রিপোর্ট পাঠানো হয়েছে বলে চিহ্নিত হলো।" + (" গ্রাহককে SMS যাচ্ছে।" if d["sms"] else "")
            except WorkflowError as e:
                form.add_error(None, str(e))
            else:
                messages.success(request, msg)
                return redirect("staff:order_detail", order_id=order.order_id)
        messages.error(request, "ফর্মে ভুল আছে, নিচে দেখুন।")

    return render(request, "staff/order_detail.html", {
        "order": order, "forms": forms, "open_action": action,
        "items": order.items.select_related("service"),
        "payments": order.payments.select_related("created_by"),
        "refunds": order.refunds.select_related("created_by"),
        "assignments": order.assignments.select_related("provider"),
        "reports": order.reports.prefetch_related("services").select_related("created_by"),
        "dispatches": order.dispatches.select_related("created_by"),
        "margin": sum((i.price - i.b2b_price for i in order.items.all()), 0) - order.discount_amount,
    })


@staff_required
def order_invoice(request, order_id):
    order = get_object_or_404(Order.objects.select_related("lab", "thana"), order_id=order_id)
    return render(request, "staff/invoice.html", {
        "order": order, "items": order.items.select_related("service"),
        "payments": order.payments.all(), "printed_at": timezone.localtime(),
    })


@staff_required
def order_create(request):
    """ফোনে পাওয়া অর্ডার (source = on-call)।"""
    form = StaffOrderForm(request.POST or None, initial={
        "collection_charge": setting_amount("Collection charge", "200"),
        "material_cost": setting_amount("Material cost", "50"), "report_mode": Order.ReportMode.SOFT})
    if request.method == "POST" and form.is_valid():
        d = form.cleaned_data
        summary = build_summary(d["lab"], list(d["services"]), d["package"], d["collection_charge"],
                                d["material_cost"])
        if summary["missing"]:
            form.add_error("services", "এই ল্যাবে নেই: " + ", ".join(s.name for s in summary["missing"]))
        else:
            form.instance.created_by = request.user
            customer = User.objects.filter(phone=d["contact_no"]).first()
            order = create_order_from_cart(form=form, summary=summary, user=customer,
                                           coupon_discount=d.get("extra_discount") or 0,
                                           source=Order.Source.ON_CALL)
            order.status = OrderStatus.CONFIRMED
            order.save(update_fields=["status"])
            order.items.update(status=OrderStatus.CONFIRMED)
            messages.success(request, f"অর্ডার #{order.order_id} তৈরি হয়েছে।")
            return redirect("staff:order_detail", order_id=order.order_id)
    return render(request, "staff/order_form.html", {"form": form})


# ---------------------------------------------------------------- রিপোর্ট
REPORT_TABS = [
    ("awaiting", "রিপোর্টের অপেক্ষায়", awaiting_reports),
    ("ready", "প্রস্তুত, পাঠানো বাকি", ready_undispatched),
    ("dispatched", "পাঠানো হয়েছে", dispatched),
]


@staff_required
def reports(request):
    """পুরনো sample-collected, undispatched ও dispatched রিপোর্ট পেজ একসাথে।"""
    tab = request.GET.get("tab", "awaiting")
    getters = {key: fn for key, _, fn in REPORT_TABS}
    tab = tab if tab in getters else "awaiting"
    q = request.GET.get("q", "").strip()
    orders = getters[tab]().select_related("lab").prefetch_related("items__service", "reports", "dispatches")
    if q:
        orders = orders.filter(Q(order_id__icontains=q) | Q(patient_name__icontains=q) | Q(contact_no__icontains=q))
    orders = orders.order_by("-updated_at" if tab == "dispatched" else "sample_collection_date")
    return render(request, "staff/reports.html", {
        "tab": tab, "q": q, "tabs": [(k, label, fn().count()) for k, label, fn in REPORT_TABS],
        "page_obj": Paginator(orders, 30).get_page(request.GET.get("page")),
        "querystring": urlencode({"tab": tab, "q": q}) + "&",
    })


# ---------------------------------------------------------------- সংগ্রহকারী
@staff_required
def assignments(request):
    """সব সংগ্রহকারীর কাজ ও বিল (পুরনো assigned-provider, paid/unpaid-provider-bill)।"""
    qs = ProviderAssignment.objects.select_related("order", "provider")
    provider = request.GET.get("provider")
    tab = request.GET.get("tab", "active")
    if provider and provider.isdigit():
        qs = qs.filter(provider_id=provider)
    if tab == "active":
        qs = qs.filter(status__in=[ProviderAssignment.Status.PENDING, ProviderAssignment.Status.CONFIRMED])
    elif tab == "unpaid":
        qs = qs.filter(status=ProviderAssignment.Status.COMPLETED, is_paid=False)
    elif tab == "paid":
        qs = qs.filter(is_paid=True)
    if request.method == "POST" and request.POST.get("action") == "pay":
        ids = request.POST.getlist("ids")
        n = pay_provider(ProviderAssignment.objects.filter(pk__in=ids), request.user)
        messages.success(request, f"{n}টি কাজের পারিশ্রমিক পরিশোধিত হিসেবে চিহ্নিত হয়েছে।")
        return redirect(request.get_full_path())
    return render(request, "staff/assignments.html", {
        "assignments": qs[:200], "tab": tab, "providers": User.objects.filter(role=User.Role.PROVIDER),
        "selected_provider": int(provider) if provider and provider.isdigit() else None,
        "unpaid_total": qs.filter(is_paid=False).aggregate(t=Sum("amount"))["t"] if tab == "unpaid" else None,
    })


@provider_or_staff_required
def my_collections(request):
    """সংগ্রহকারীর নিজের পেজ (মোবাইলে ব্যবহারের জন্য): আজ ও সামনের কাজ।"""
    today = timezone.localdate()
    qs = ProviderAssignment.objects.filter(provider=request.user).select_related("order", "order__thana")
    return render(request, "staff/my_collections.html", {
        "upcoming": qs.filter(status__in=[ProviderAssignment.Status.PENDING, ProviderAssignment.Status.CONFIRMED],
                              scheduled_date__lte=today + timedelta(days=7)).order_by("scheduled_date", "time_slot"),
        "done": qs.filter(status=ProviderAssignment.Status.COMPLETED).order_by("-completed_at")[:20],
        "earned_unpaid": qs.filter(status=ProviderAssignment.Status.COMPLETED, is_paid=False).aggregate(
            t=Sum("amount"))["t"] or 0,
    })


@provider_or_staff_required
@require_POST
def assignment_update(request, pk):
    a = get_object_or_404(ProviderAssignment, pk=pk)
    if not request.user.is_staff and a.provider_id != request.user.pk:
        return redirect("staff:my_collections")
    try:
        if request.POST.get("action") == "confirm":
            a.status = ProviderAssignment.Status.CONFIRMED
            a.save(update_fields=["status", "updated_at"])
        elif request.POST.get("action") == "complete":
            complete_assignment(a, request.user)
            messages.success(request, f"#{a.order.order_id}: স্যাম্পল সংগ্রহ সম্পন্ন।")
    except WorkflowError as e:
        messages.error(request, str(e))
    return redirect(request.POST.get("next") or "staff:my_collections")


# ---------------------------------------------------------------- প্রেসক্রিপশন
@staff_required
def prescriptions(request):
    if request.method == "POST":
        p = get_object_or_404(Prescription, pk=request.POST.get("id"))
        p.status = Prescription.Status.RESOLVED
        p.resolved_by = request.user
        p.save(update_fields=["status", "resolved_by", "updated_at"])
        messages.success(request, f"{p.name}-এর প্রেসক্রিপশন সমাধান হিসেবে চিহ্নিত।")
        return redirect("staff:prescriptions")
    tab = request.GET.get("tab", "pending")
    return render(request, "staff/prescriptions.html", {
        "tab": tab, "items": Prescription.objects.filter(status=tab)[:100]})


# ---------------------------------------------------------------- নোটিফিকেশন
@provider_or_staff_required
def notifications(request):
    qs = staff_notifications(request.user)
    if request.method == "POST":
        qs.filter(is_read=False).update(is_read=True)
        return redirect("staff:notifications")
    return render(request, "staff/notifications.html", {"items": qs[:100]})


@provider_or_staff_required
def notifications_poll(request):
    """প্রতি ৩০ সেকেন্ডে পেজের জাভাস্ক্রিপ্ট এখানে জিজ্ঞেস করে নতুন কিছু এসেছে কি না
    (cPanel-এ WebSocket চলে না, তাই পুরনো Socket.IO-র বদলে এই পদ্ধতি)।"""
    qs = staff_notifications(request.user)
    since = request.GET.get("since", "0")
    new = qs.filter(pk__gt=int(since) if since.isdigit() else 0).order_by("pk")[:10]
    return JsonResponse({
        "unread": qs.filter(is_read=False).count(),
        "latest_id": qs.order_by("-pk").values_list("pk", flat=True).first() or 0,
        "new": [{"id": n.pk, "message": n.message, "link": n.link} for n in new],
    })
