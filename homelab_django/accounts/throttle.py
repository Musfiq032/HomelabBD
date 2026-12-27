"""বারবার ভুল চেষ্টা আটকানো (লগইন, অর্ডার খোঁজা, কুপন), আর কোড পাঠানো ও ফাইল আপলোডের সীমা।

cPanel-এ Redis নেই, আর প্রতিটি প্রসেসের নিজের মেমরি আলাদা, তাই ভুল চেষ্টাগুলো ডাটাবেসে গোনা হয়।
"""
import hashlib
import logging
from datetime import timedelta

from django.utils import timezone

from .models import FailedAttempt

logger = logging.getLogger(__name__)
WINDOW = timedelta(minutes=15)
MESSAGE = "অনেকবার ভুল তথ্য দেওয়া হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।"


def _short(key):
    """ঘরটি ১০০ অক্ষরের; লম্বা ইমেইলের বদলে হ্যাশ।"""
    return key if len(key) <= 100 else hashlib.sha256(key.encode()).hexdigest()


def is_blocked(limits, window=WINDOW):
    """limits: {কী: সর্বোচ্চ ভুল}। যেকোনো একটির সীমা পেরোলেই আটকায়।"""
    since = timezone.now() - window
    for key, limit in limits.items():
        if FailedAttempt.objects.filter(key=_short(key), created_at__gte=since).count() >= limit:
            logger.warning("Rate limit: %s", key)
            return True
    return False


def record_failure(limits):
    FailedAttempt.objects.filter(created_at__lt=timezone.now() - timedelta(days=1)).delete()
    FailedAttempt.objects.bulk_create([FailedAttempt(key=_short(key)) for key in limits])


def clear(key):
    FailedAttempt.objects.filter(key=_short(key)).delete()


def per_ip(action, ip, limit):
    """এক IP থেকে মোট সীমা। IP জানা না গেলে সীমা বসে না। মোবাইল ইন্টারনেটে অনেকের IP এক হয়, তাই limit বড় রাখুন।"""
    return {f"{action}:ip:{ip}": limit} if ip else {}


def allow(action, ip, limit, window=timedelta(hours=1)):
    """ভুল হোক বা না হোক, প্রতিবার গোনা হয় (কোড পাঠানো, আপলোড)। সীমা পেরোলে False।"""
    limits = per_ip(action, ip, limit)
    if is_blocked(limits, window):
        return False
    record_failure(limits)
    return True
