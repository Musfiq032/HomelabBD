"""তারিখের সীমা থেকে ডাটাবেসে খোঁজার সময়সীমা।

`created_at__date=...` MySQL-এ টাইমজোন টেবিল না থাকলে (cPanel-এ সাধারণত থাকে না) কিছুই মেলে না।
তাই আমরা ঢাকার সময়ে দিনের শুরু ও শেষ হিসাব করে `__gte`/`__lt` দিয়ে খুঁজি।
"""
from datetime import datetime, time, timedelta

from django.utils import timezone


def day_start(d):
    return timezone.make_aware(datetime.combine(d, time.min))


def day_bounds(start, end=None):
    """start দিনের শুরু থেকে end দিনের শেষ পর্যন্ত (end না দিলে শুধু start দিনটি)।"""
    end = end or start
    return day_start(start), day_start(end + timedelta(days=1))


def in_days(field, start, end=None):
    """filter(**in_days("created_at", d1, d2)) এভাবে ব্যবহার করুন।"""
    lo, hi = day_bounds(start, end)
    return {f"{field}__gte": lo, f"{field}__lt": hi}
