"""OTP পাঠানো ও যাচাই। পুরনো otp.service.ts-এর কাজ।"""
from datetime import timedelta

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
    otp = OTP.issue(phone, purpose, minutes=5)
    ok = send_sms(phone, f"Homelab BD verification code: {otp.code}. Valid for 5 minutes. Do not share this code.")
    if not ok:
        raise OTPError("SMS পাঠানো যায়নি। একটু পরে আবার চেষ্টা করুন বা হটলাইনে কল করুন।")
    return otp


def verify_otp(phone, purpose, code, session):
    """ঠিক থাকলে True। ভুল কোড বারবার দিলে আটকে দেয় (সেশনে গুনে রাখি)।"""
    key = f"otp_attempts_{purpose}_{phone}"
    attempts = session.get(key, 0)
    if attempts >= MAX_ATTEMPTS:
        raise OTPError("অনেকবার ভুল কোড দেওয়া হয়েছে। নতুন কোড চান।")
    otp = OTP.objects.filter(phone=phone, purpose=purpose, is_verified=False).order_by("-created_at").first()
    if not otp or otp.is_expired:
        raise OTPError("কোডের মেয়াদ শেষ। নতুন কোড চান।")
    if otp.code != code.strip():
        session[key] = attempts + 1
        raise OTPError("কোডটি সঠিক নয়।")
    otp.is_verified = True
    otp.save(update_fields=["is_verified"])
    session.pop(key, None)
    return True
