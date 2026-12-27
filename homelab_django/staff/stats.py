"""ড্যাশবোর্ডের চার্ট ও তুলনার হিসাব।

দিন ও মাস ভাগ করা হয় পাইথনে, ডাটাবেসে নয়: cPanel-এর MySQL-এ টাইমজোন টেবিল নেই, তাই Trunc চলে না (core/dates.py)।
"""
from datetime import timedelta

from django.db.models import Count, Sum
from django.utils import timezone
from django.utils.formats import date_format

from core.dates import day_start, in_days
from core.templatetags.brand import bn
from orders.models import Order, OrderItem, OrderStatus, Payment

OPEN_STAGES = [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.ASSIGNED, OrderStatus.COLLECTED,
               OrderStatus.PROCESSING]


def _live():
    return Order.objects.exclude(status=OrderStatus.CANCELED)


def _months_back(day, n):
    y, m = divmod(day.year * 12 + day.month - 1 - n, 12)
    return day.replace(year=y, month=m + 1, day=1)


def series(today):
    """গত ৩০ দিন ও ১২ মাসের অর্ডার (বাতিল বাদে) আর জমা: [লেবেল, অর্ডার, টাকা]।"""
    months = [_months_back(today, n) for n in range(11, -1, -1)]
    days = [today - timedelta(n) for n in range(29, -1, -1)]
    since = min(months[0], days[0])
    by_day, by_month = {}, {}

    def add(moment, slot, value):
        d = timezone.localtime(moment).date()
        for box, key in ((by_day, d), (by_month, d.replace(day=1))):
            box.setdefault(key, [0, 0])[slot] += value

    for moment in _live().filter(created_at__gte=day_start(since)).values_list("created_at", flat=True):
        add(moment, 0, 1)
    for moment, amount in Payment.objects.filter(created_at__gte=day_start(since)).values_list("created_at", "amount"):
        add(moment, 1, float(amount))
    return {
        "days": [[bn(date_format(d, "j M")), *by_day.get(d, [0, 0])] for d in days],
        "months": [[bn(date_format(m, "M y")), *by_month.get(m, [0, 0])] for m in months],
    }


def _change(now, before):
    return round((now - before) * 100 / before) if before else None


def month_so_far(today):
    """এ মাসের আজ পর্যন্ত, আর গত মাসের একই কয় দিনের সাথে তুলনা (শতাংশ)।"""
    first = today.replace(day=1)
    last_first = _months_back(today, 1)
    last_same = min(last_first + timedelta(today.day - 1), first - timedelta(1))

    def orders(a, b):
        return _live().filter(**in_days("created_at", a, b)).count()

    def received(a, b):
        return Payment.objects.filter(**in_days("created_at", a, b)).aggregate(t=Sum("amount"))["t"] or 0

    bills = _live().filter(**in_days("created_at", first, today)).aggregate(
        total=Sum("total"), received=Sum("received_amount"), due=Sum("due"))
    bills = {k: v or 0 for k, v in bills.items()}
    n, money = orders(first, today), received(first, today)
    return {
        "orders": n, "orders_change": _change(n, orders(last_first, last_same)),
        "received": money, "received_change": _change(money, received(last_first, last_same)),
        "bills": bills, "collected_percent": min(100, round(bills["received"] * 100 / bills["total"])) if bills["total"] else 0,
    }


def _with_width(rows):
    top = max((r["n"] for r in rows), default=0)
    for r in rows:
        r["width"] = round(r["n"] * 100 / top) if top else 0
    return rows


def stages():
    """চলমান অর্ডার কোন ধাপে কয়টি।"""
    counts = dict(Order.objects.filter(status__in=OPEN_STAGES).values_list("status").annotate(n=Count("id")))
    return _with_width([{"key": s.value, "name": s.label, "n": counts.get(s.value, 0)} for s in OPEN_STAGES])


def popular(today, limit=5):
    """গত ৩০ দিনে সবচেয়ে বেশি চাওয়া টেস্ট ও ল্যাব।"""
    recent = _live().filter(created_at__gte=day_start(today - timedelta(29)))
    tests = (OrderItem.objects.filter(order__in=recent).exclude(status=OrderStatus.CANCELED)
             .values("service__name").annotate(n=Count("id")).order_by("-n", "service__name")[:limit])
    labs = recent.values("lab__name").annotate(n=Count("id")).order_by("-n", "lab__name")[:limit]
    return {"tests": _with_width([{"name": t["service__name"], "n": t["n"]} for t in tests]),
            "labs": _with_width([{"name": t["lab__name"], "n": t["n"]} for t in labs])}
