"""ব্রাউজার থেকে আসা মান বিশ্বাস করার আগে যাচাই। ঠিকানা, আইডি আর IP সব জায়গায় এখান দিয়ে নিন।"""
import ipaddress

from django.http import Http404
from django.shortcuts import get_object_or_404
from django.utils.http import url_has_allowed_host_and_scheme


def safe_url(request, url, fallback):
    """url নিজের সাইটের হলে সেটি, নইলে fallback। নইলে ফর্মে অন্য সাইটের ঠিকানা বসিয়ে লোককে সেখানে পাঠানো যেত।"""
    if url and url.startswith("/") and url_has_allowed_host_and_scheme(url, allowed_hosts={request.get_host()}):
        return url
    return fallback


def clean_id(value):
    """"12" থেকে 12; অন্য কিছু হলে None। (isdigit() একা যথেষ্ট নয়: "²"-ও তাতে পাস করে।)"""
    value = str(value or "")
    return int(value) if value.isascii() and value.isdigit() and len(value) <= 18 else None


def get_by_id(model_or_qs, value):
    """ফর্ম থেকে আসা আইডি দিয়ে একটি সারি। আইডি ভুল বা উল্টাপাল্টা হলে 404।"""
    pk = clean_id(value)
    if pk is None:
        raise Http404
    return get_object_or_404(model_or_qs, pk=pk)


def client_ip(request):
    """ব্যবহারকারীর IP; বোঝা না গেলে "" (তখন IP ধরে কোনো সীমা বসে না, নইলে সবাই একসাথে আটকে যেত)।

    X-Forwarded-For যে কেউ বানিয়ে পাঠাতে পারে, তাই তা দেখা হয় শুধু রিকোয়েস্ট একই সার্ভারের প্রক্সি থেকে এলে।
    """
    def parse(text):
        try:
            return ipaddress.ip_address((text or "").strip())
        except ValueError:
            return None

    ip = parse(request.META.get("REMOTE_ADDR"))
    if ip and ip.is_private:
        ip = parse(request.META.get("HTTP_X_FORWARDED_FOR", "").split(",")[-1])
        if ip and ip.is_private:
            ip = None
    return str(ip) if ip else ""
