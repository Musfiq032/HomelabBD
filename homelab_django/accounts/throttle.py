"""বারবার ভুল চেষ্টা আটকানো (লগইন, অর্ডার খোঁজা)।

cPanel-এ Redis নেই, আর প্রতিটি প্রসেসের নিজের মেমরি আলাদা, তাই ভুল চেষ্টাগুলো ডাটাবেসে গোনা হয়।
"""
import hashlib
from datetime import timedelta

from django.utils import timezone

from .models import FailedAttempt

WINDOW = timedelta(minutes=15)
MESSAGE = "অনেকবার ভুল তথ্য দেওয়া হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।"


def _short(key):
    """ঘরটি ১০০ অক্ষরের; লম্বা ইমেইলের বদলে হ্যাশ।"""
    return key if len(key) <= 100 else hashlib.sha256(key.encode()).hexdigest()


def is_blocked(limits):
    """limits: {কী: সর্বোচ্চ ভুল}। যেকোনো একটির সীমা পেরোলেই আটকায়।"""
    since = timezone.now() - WINDOW
    return any(FailedAttempt.objects.filter(key=_short(key), created_at__gte=since).count() >= limit
               for key, limit in limits.items())


def record_failure(limits):
    FailedAttempt.objects.filter(created_at__lt=timezone.now() - timedelta(days=1)).delete()
    FailedAttempt.objects.bulk_create([FailedAttempt(key=_short(key)) for key in limits])


def clear(key):
    FailedAttempt.objects.filter(key=_short(key)).delete()
