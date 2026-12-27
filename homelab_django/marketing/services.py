"""SMS মার্কেটিং: নম্বর যাচাই, কয়টি SMS লাগবে হিসাব, ভাগ করে পাঠানো, ইতিহাস রাখা।"""
import re

from django.db.models import Q

from accounts.forms import normalize_phone
from core.sms import send_sms, sms_parts

from .models import SMSLog

BD_MOBILE = re.compile(r"^01[3-9]\d{8}$")
CHUNK = 100  # এক অনুরোধে কতগুলো নম্বর (URL খুব লম্বা না করতে)


def parse_numbers(text):
    """কমা, স্পেস বা নতুন লাইনে আলাদা করা নম্বর থেকে: (বৈধ, ভুল, ডুপ্লিকেট)। পুরনো validateBangladeshMobileNumbers।"""
    valid, invalid, duplicates, seen = [], [], [], set()
    for raw in re.split(r"[\s,;]+", text or ""):
        if not raw:
            continue
        n = normalize_phone(raw)
        if not BD_MOBILE.match(n):
            invalid.append(raw)
        elif n in seen:
            duplicates.append(n)
        else:
            seen.add(n)
            valid.append(n)
    return valid, invalid, duplicates


def estimate(numbers, message):
    parts = sms_parts(message)
    return {"numbers": len(numbers), "parts": parts, "total": parts * len(numbers), "chars": len(message)}


def send_campaign(numbers, message, user, note=""):
    """ভাগে ভাগে পাঠায়, প্রতিটি ভাগের ফল ইতিহাসে লেখে। ফেরত দেয় (সফল নম্বর, ব্যর্থ নম্বর)।"""
    ok = failed = 0
    parts = sms_parts(message)
    for i in range(0, len(numbers), CHUNK):
        chunk = numbers[i:i + CHUNK]
        success = send_sms(chunk, message)
        SMSLog.objects.create(numbers=",".join(chunk), message=message, total_numbers=len(chunk),
                              sms_count=len(chunk) * parts, is_success=success, note=note,
                              created_by=user, updated_by=user)
        if success:
            ok += len(chunk)
        else:
            failed += len(chunk)
    return ok, failed


def customer_numbers(source, start=None, end=None):
    """গ্রাহকের নম্বর: 'accounts' = অ্যাকাউন্ট খোলা সবাই, 'orders' = এই সময়ে অর্ডার করেছেন যাঁরা।"""
    from accounts.models import User
    from core.dates import in_days
    from orders.models import Order

    if source == "accounts":
        qs = User.objects.filter(role=User.Role.PATIENT, status="active", phone__isnull=False).values_list("phone", flat=True)
    else:
        qs = Order.objects.filter(~Q(status="canceled"), **in_days("created_at", start, end)
                                  ).values_list("contact_no", flat=True)
    return sorted(set(qs))
