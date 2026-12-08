"""রিপোর্ট আপলোড ও পাঠানোর নিয়ম (পুরনো report মডিউল + undispatched report পেজের কাজ)।"""
from django.conf import settings
from django.db import transaction
from django.utils import timezone

from core.models import Notification
from core.sms import send_sms
from orders.models import Order, OrderItem, OrderStatus
from orders.workflow import WorkflowError, _touch

from .models import Report, ReportDispatch

# যে অবস্থায় থাকলে অর্ডারকে "রিপোর্টের অপেক্ষায়" ধরা হয়
AWAITING_STATUSES = [OrderStatus.COLLECTED, OrderStatus.PROCESSING]


@transaction.atomic
def upload_report(order, user, file, services):
    """রিপোর্ট ফাইল রাখে, বেছে নেওয়া টেস্টগুলো 'প্রস্তুত' করে।

    সব টেস্টের রিপোর্ট এলে অর্ডার 'প্রক্রিয়াধীন' থেকে আর এগোয় না; পাঠানোর পর (dispatch) 'রিপোর্ট পাঠানো হয়েছে' হয়।
    """
    if order.status == OrderStatus.CANCELED:
        raise WorkflowError("বাতিল অর্ডারে রিপোর্ট দেওয়া যায় না।")
    report = Report.objects.create(order=order, file=file, created_by=user, updated_by=user)
    report.services.set(services)
    order.items.filter(service__in=services).exclude(report_status=OrderItem.ReportStatus.CANCELED).update(
        report_status=OrderItem.ReportStatus.READY)
    if order.status in (OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.ASSIGNED, OrderStatus.COLLECTED):
        order.status = OrderStatus.PROCESSING
        order.items.exclude(status=OrderStatus.CANCELED).update(status=OrderStatus.PROCESSING)
    _touch(order, user)
    return report


@transaction.atomic
def delete_report(report, user):
    """ভুল ফাইল দিলে মুছে ফেলা। ওই টেস্টগুলোর অন্য কোনো রিপোর্ট না থাকলে আবার 'প্রস্তুত নয়' হয়।"""
    order = report.order
    service_ids = list(report.services.values_list("pk", flat=True))
    file = report.file
    report.delete()
    still_ready = set(Report.objects.filter(order=order, services__in=service_ids)
                      .values_list("services", flat=True))
    order.items.filter(service_id__in=set(service_ids) - still_ready,
                       report_status=OrderItem.ReportStatus.READY).update(
        report_status=OrderItem.ReportStatus.NOT_READY)
    if file:
        transaction.on_commit(lambda: file.storage.delete(file.name))
    _touch(order, user)


def report_sms_text(order):
    link = f"{settings.SITE_URL.rstrip('/')}/track/?order_id={order.order_id}"
    return (f"Homelab BD: {order.patient_name}, your report for order #{order.order_id} is ready. "
            f"Download: {link} (use your mobile no.)")


@transaction.atomic
def dispatch_report(order, user, method, note="", sms=False):
    """রিপোর্ট গ্রাহকের কাছে পাঠানো হলো বলে চিহ্নিত করা। sms=True হলে গ্রাহককে ডাউনলোডের লিংক SMS করে।"""
    if order.status == OrderStatus.CANCELED:
        raise WorkflowError("বাতিল অর্ডারের রিপোর্ট পাঠানো যায় না।")
    if not order.reports.exists() and method in (ReportDispatch.Method.SMS, ReportDispatch.Method.EMAIL,
                                                 ReportDispatch.Method.WHATSAPP):
        raise WorkflowError("আগে রিপোর্ট ফাইল আপলোড করুন।")
    d = ReportDispatch.objects.create(order=order, delivery_method=method, note=note, created_by=user,
                                      updated_by=user)
    order.report_dispatch_status = Order.DispatchStatus.DISPATCHED
    if order.status != OrderStatus.COMPLETE:
        order.status = OrderStatus.REPORT_DELIVERED
        order.items.exclude(status=OrderStatus.CANCELED).update(status=OrderStatus.REPORT_DELIVERED)
    _touch(order, user)
    if order.customer_id:
        Notification.objects.create(message=f"অর্ডার #{order.order_id}-এর রিপোর্ট পাঠানো হয়েছে।",
                                    link=f"/orders/{order.order_id}/", audience=Notification.Audience.USER,
                                    user=order.customer)
    if sms:
        text = report_sms_text(order)
        transaction.on_commit(lambda: send_sms(order.contact_no, text))
    return d


def awaiting_reports():
    """স্যাম্পল নেওয়া হয়েছে কিন্তু সব টেস্টের রিপোর্ট আসেনি।"""
    return (Order.objects.filter(status__in=AWAITING_STATUSES,
                                 items__report_status=OrderItem.ReportStatus.NOT_READY).distinct())


def ready_undispatched():
    """অন্তত একটি রিপোর্ট আছে, কিন্তু এখনো পাঠানো হয়নি (পুরনো undispatched report)।"""
    return (Order.objects.exclude(status=OrderStatus.CANCELED)
            .filter(report_dispatch_status=Order.DispatchStatus.PENDING, reports__isnull=False).distinct())


def dispatched():
    return Order.objects.filter(report_dispatch_status=Order.DispatchStatus.DISPATCHED)


def cleanup_old_files(now=None, dry_run=False):
    """পুরনো রিপোর্ট ফাইল ও প্রেসক্রিপশন মুছে ফেলে (পুরনো সাইটের reportScheduler/prescriptionScheduler)।

    রিপোর্ট: ফাইল মোছে, রেকর্ড রাখে (কবে কোন টেস্টের রিপোর্ট দেওয়া হয়েছিল তা দেখা যায়)।
    প্রেসক্রিপশন: রেকর্ডসহ মুছে যায়।
    """
    from datetime import timedelta

    from orders.models import Prescription

    now = now or timezone.now()
    reports = Report.objects.filter(file_removed_at__isnull=True,
                                    created_at__lt=now - timedelta(days=settings.REPORT_RETENTION_DAYS)
                                    ).exclude(file="")
    prescriptions = Prescription.objects.filter(
        created_at__lt=now - timedelta(days=settings.PRESCRIPTION_RETENTION_DAYS))
    counts = {"reports": reports.count(), "prescriptions": prescriptions.count()}
    if dry_run:
        return counts
    for r in reports:
        r.file.storage.delete(r.file.name)
        r.file = ""
        r.file_removed_at = now
        r.save(update_fields=["file", "file_removed_at"])
    for p in prescriptions:
        if p.image:
            p.image.storage.delete(p.image.name)
        p.delete()
    return counts
