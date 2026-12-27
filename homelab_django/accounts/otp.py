"""OTP পাঠানো ও যাচাই। পুরনো otp.service.ts-এর কাজ।"""
from datetime import timedelta

from django.db.models import F
from django.utils import timezone

from core.mail import send_code_email
from core.sms import send_sms

from . import throttle
from .models import OTP

MINUTES = 5
MAX_PER_HOUR = 5
MAX_ATTEMPTS = 5
MAX_PER_IP = 20  # এক ঘণ্টায়; নইলে হাজার নম্বরে কোড পাঠিয়ে SMS-এর টাকা শেষ করা যেত


class OTPError(Exception):
    pass


def send_otp(sent_to, purpose, ip=""):
    """ফোন নম্বর হলে SMS, ইমেইল হলে মেইল।"""
    recent = OTP.objects.filter(sent_to=sent_to, created_at__gte=timezone.now() - timedelta(hours=1)).count()
    if recent >= MAX_PER_HOUR:
        raise OTPError("এক ঘণ্টায় অনেকবার কোড চাওয়া হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।")
    if not throttle.allow("otp", ip, MAX_PER_IP):
        raise OTPError("এই ইন্টারনেট সংযোগ থেকে অনেকবার কোড চাওয়া হয়েছে। এক ঘণ্টা পরে আবার চেষ্টা করুন।")
    otp, code = OTP.issue(sent_to, purpose, minutes=MINUTES)
    if "@" in sent_to:
        if not send_code_email(sent_to, code, purpose, MINUTES):
            raise OTPError("মেইল পাঠানো যায়নি। ঠিকানাটি দেখে আবার চেষ্টা করুন, অথবা মোবাইল নম্বর দিয়ে করুন।")
        return otp
    ok = send_sms(sent_to, f"Homelab BD verification code: {code}. Valid for {MINUTES} minutes. Do not share this code.")
    if not ok:
        raise OTPError("SMS পাঠানো যায়নি। একটু পরে আবার চেষ্টা করুন বা হটলাইনে কল করুন।")
    return otp


def verify_otp(sent_to, purpose, code):
    """ঠিক থাকলে True। ভুল চেষ্টা কোডের সাথেই গোনা হয়, তাই নতুন ব্রাউজার খুলেও সীমা এড়ানো যায় না।"""
    otp = OTP.objects.filter(sent_to=sent_to, purpose=purpose, is_verified=False).order_by("-created_at").first()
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
