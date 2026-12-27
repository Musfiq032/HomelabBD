"""BulkSMSBD দিয়ে SMS পাঠানো (পুরনো helpers/sendSMS.ts-এর Python সংস্করণ)।"""
import logging
import math

import requests
from django.conf import settings

logger = logging.getLogger(__name__)
API_URL = "http://bulksmsbd.net/api/smsapi"


def sms_parts(message):
    """একটি বার্তায় কয়টি SMS লাগবে। বাংলা (Unicode) হলে ৭০ অক্ষরে এক SMS, ইংরেজি হলে ১৬০।"""
    per = 70 if any(ord(c) > 127 for c in message) else 160
    return max(1, math.ceil(len(message) / per))


def send_sms(numbers, message):
    """numbers: একটি নম্বর বা নম্বরের লিস্ট। সফল হলে True দেয়।

    SMS_ENABLED=False থাকলে আসল SMS না পাঠিয়ে শুধু লগে লেখে (লোকাল টেস্টের জন্য)।
    """
    if isinstance(numbers, (list, tuple, set)):
        numbers = ",".join(numbers)
    if not settings.SMS_ENABLED:
        logger.info("[SMS disabled] to=%s msg=%s", numbers, message)
        return True
    try:
        resp = requests.get(API_URL, params={
            "api_key": settings.BULK_SMS_API_KEY,
            "type": "text",
            "number": numbers,
            "senderid": settings.BULK_SMS_SENDER_ID,
            "message": message,
        }, timeout=15)
        data = resp.json()
        ok = str(data.get("response_code")) == "202"
        if not ok:
            logger.warning("SMS failed: %s", data)
        return ok
    except (requests.RequestException, ValueError) as e:
        # এররের লেখায় পুরো লিংক থাকে, অর্থাৎ API key ও OTP; তাই লগে শুধু এররের ধরন
        logger.error("SMS request failed: %s", type(e).__name__)
        return False
