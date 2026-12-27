"""প্রোফাইল ও "আমার অর্ডার" পেজের তথ্য: চলমান অর্ডার, রিপোর্ট আর পুরনো অর্ডার।"""
from django.conf import settings
from django.utils import timezone

from orders.models import Order, OrderStatus
from orders.views import ORDER_STEPS, STEP_NOTES, _step_index

OPEN = [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.ASSIGNED, OrderStatus.COLLECTED,
        OrderStatus.PROCESSING]
BEFORE_SAMPLE = OPEN[:3]


def _day_word(day, today):
    return {0: "আজ", 1: "আগামীকাল", 2: "পরশু"}.get((day - today).days, "") if day else ""


def user_orders(user):
    """গ্রাহকের সব অর্ডার, নতুনটা আগে। প্রতিটির সাথে টেস্টের নাম ও কোন ধাপে আছে তা বসানো থাকে।"""
    orders = list(Order.objects.filter(customer=user).select_related("lab", "package")
                  .prefetch_related("items__service", "reports__services"))
    today = timezone.localdate()
    for o in orders:
        o.tests = [i.service for i in o.items.all()]
        o.is_open = o.status in OPEN
        o.step = _step_index(o.status) + 1
        o.step_note = STEP_NOTES.get(o.status, "")
        o.before_sample = o.status in BEFORE_SAMPLE
        o.day_word = _day_word(o.sample_collection_date, today) if o.before_sample else ""
        o.fasting = [t.name for t in o.tests if t.needs_fasting] if o.before_sample else []
    return orders


def patients(orders):
    """যাঁদের নামে অর্ডার হয়েছে, বেশি অর্ডার আগে। একজন হলে ফিল্টার লাগে না।"""
    count = {}
    for o in orders:
        count[o.patient_name] = count.get(o.patient_name, 0) + 1
    rows = sorted(count.items(), key=lambda r: -r[1])
    return rows if len(rows) > 1 else []


def profile_overview(user):
    orders = user_orders(user)
    # যেটির নমুনা নেওয়ার তারিখ সবচেয়ে কাছে সেটি আগে
    running = sorted((o for o in orders if o.is_open),
                     key=lambda o: (o.sample_collection_date is None, o.sample_collection_date or 0, o.pk))
    today, keep = timezone.localdate(), settings.REPORT_RETENTION_DAYS
    reports = []
    for o in orders:
        for r in o.reports.all():
            if r.available:
                r.for_order = o
                r.left = max(0, keep - (today - timezone.localtime(r.created_at).date()).days)
                r.left_percent = min(100, round(r.left * 100 / keep)) if keep else 0
                r.names = [s.name for s in r.services.all()] or [t.name for t in o.tests]
                reports.append(r)
    reports.sort(key=lambda r: r.created_at, reverse=True)
    return {
        "orders": orders[:5], "order_count": len(orders), "patients": patients(orders[:5]),
        "current": running[0] if running else None, "more_running": max(0, len(running) - 1),
        "reports": reports, "retention_days": keep, "steps": ORDER_STEPS,
    }
