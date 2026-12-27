"""OTP পাঠানো ও যাচাই। পুরনো otp.service.ts-এর কাজ।"""
from datetime import timedelta

from django.db.models import F
from django.utils import timezone

from core.sms import send_sms

from .models import OTP

MAX_PER_HOUR = 5
MAX_ATTEMPTS = 5


class OTPError(Exception):
    pass


def send_otp(phone, purpose):
    recent = OTP.objects.filter(phone=phone, created_at__gte=timezone.now() - timedelta(hours=1)).count()
    if recent >= MAX_PER_HOUR:
        raise OTPError("এক ঘণ্টায় অনেকবার কোড চাওয়া হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।")
    otp, code = OTP.issue(phone, purpose, minutes=5)
    ok = send_sms(phone, f"Homelab BD verification code: {code}. Valid for 5 minutes. Do not share this code.")
    if not ok:
        raise OTPError("SMS পাঠানো যায়নি। একটু পরে আবার চেষ্টা করুন বা হটলাইনে কল করুন।")
    return otp


def verify_otp(phone, purpose, code):
    """ঠিক থাকলে True। ভুল চেষ্টা কোডের সাথেই গোনা হয়, তাই নতুন ব্রাউজার খুলেও সীমা এড়ানো যায় না।"""
    otp = OTP.objects.filter(phone=phone, purpose=purpose, is_verified=False).order_by("-created_at").first()
    if not otp or otp.is_expired:
        raise OTPError("কোডের মেয়াদ শেষ। নতুন কোড চান।")
    # আগে গোনা, পরে মেলানো: একসাথে অনেক রিকোয়েস্ট পাঠিয়েও ৫টির বেশি কোড যাচাই করানো যায় না
    if not OTP.objects.filter(pk=otp.pk, attempts__lt=MAX_ATTEMPTS).update(attempts=F("attempts") + 1):
        raise OTPError("অনেকবার ভুল কোড দেওয়া হয়েছে। নতুন কোড চান।")
    if not otp.matches(code.strip()):
        raise OTPError("কোডটি সঠিক নয়।")
    otp.is_verified = True
    otp.save(update_fields=["is_verified"])
    return True
