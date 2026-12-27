"""কোডের মেইল পাঠানো। SMS-এর জন্য core/sms.py যা করে, মেইলের জন্য এটি তা-ই করে।"""
import logging
from email.mime.image import MIMEImage

from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string

from core.templatetags.brand import bn

logger = logging.getLogger(__name__)
LOGO = "email-logo"

TEXTS = {
    "signup": ("অ্যাকাউন্ট খোলার কোড", "নতুন অ্যাকাউন্ট খুলতে নিচের ৬ অঙ্কের কোডটি আমাদের সাইটে লিখুন।",
               "আপনি অ্যাকাউন্ট খুলতে না চাইলে কিছু করতে হবে না। কোড ছাড়া অ্যাকাউন্ট খুলবে না।"),
    "reset": ("পাসওয়ার্ড বদলানোর কোড", "নতুন পাসওয়ার্ড দিতে নিচের ৬ অঙ্কের কোডটি আমাদের সাইটে লিখুন।",
              "আপনি পাসওয়ার্ড বদলাতে না চাইলে কিছু করতে হবে না। আপনার পাসওয়ার্ড আগের মতোই থাকবে।"),
}


def email_ready():
    """ইমেইলের অপশন দেখানো যাবে কি না। সার্ভারে মেইলের সেটিং না বসানো পর্যন্ত শুধু মোবাইল থাকে।"""
    return settings.EMAIL_ENABLED or settings.DEBUG


def code_context(code, purpose, minutes, logo_src=f"cid:{LOGO}"):
    heading, intro, not_you = TEXTS[purpose]
    return {
        "code": code, "heading": heading, "intro": intro, "not_you": not_you, "minutes_bn": bn(minutes),
        "logo_src": logo_src, "brand": settings.SITE_NAME, "phone": settings.SITE_PHONE,
        "phone_link": settings.SITE_PHONE.replace("-", ""), "site_url": settings.SITE_URL,
        "site_host": settings.SITE_URL.split("://")[-1].rstrip("/"),
    }


def send_code_email(address, code, purpose, minutes):
    """সফল হলে True। EMAIL_ENABLED=False থাকলে লোকালে কোডটি টার্মিনালে লেখে, আর সার্ভারে False দেয়।"""
    if not email_ready():
        return False
    if not settings.EMAIL_ENABLED:
        logger.info("[Email disabled] to=%s code=%s", address, code)
        return True
    ctx = code_context(code, purpose, minutes)
    mail = EmailMultiAlternatives(f"{code} আপনার {settings.SITE_NAME_EN} কোড", render_to_string("emails/code.txt", ctx),
                                  settings.DEFAULT_FROM_EMAIL, [address])
    mail.attach_alternative(render_to_string("emails/code.html", ctx), "text/html")
    mail.mixed_subtype = "related"  # লোগো মেইলের ভেতরেই থাকে, তাই "ছবি দেখান" চাপতে হয় না
    logo = MIMEImage((settings.BASE_DIR / "static" / "img" / "email-logo.png").read_bytes())
    logo.add_header("Content-ID", f"<{LOGO}>")
    logo.add_header("Content-Disposition", "inline", filename="logo.png")
    mail.attach(logo)
    try:
        return mail.send() == 1
    except OSError:  # smtplib-এর সব ভুলও OSError
        logger.exception("Email failed")
        return False
