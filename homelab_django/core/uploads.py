"""আপলোড করা ফাইল যাচাই ও নিরাপদে দেখানো। নামের শেষে .jpg থাকলেই সেটি ছবি নয়, তাই ভেতরের শুরুর অংশ মেলানো হয়।"""
from django.core.exceptions import ValidationError

# এক্সটেনশন -> যে ধরন হিসেবে ব্রাউজারে দেখানো যায়। তালিকার বাইরের ফাইল (যেমন .html) শুধু ডাউনলোড হয়
TYPES = {"pdf": "application/pdf", "jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "webp": "image/webp"}


def extension(name):
    return name.rsplit(".", 1)[-1].lower() if "." in name else ""


def real_kind(f):
    """ফাইলের ভেতর দেখে "pdf", "image" বা ""।"""
    f.seek(0)
    head = f.read(1024)
    f.seek(0)
    if b"%PDF-" in head:
        return "pdf"
    if head.startswith((b"\xff\xd8\xff", b"\x89PNG\r\n\x1a\n")) or (head[:4] == b"RIFF" and head[8:12] == b"WEBP"):
        return "image"
    return ""


def validate_upload(f):
    """ফোনে PNG ছবির নামও অনেক সময় .jpg হয়, তাই ছবির মধ্যে কোন ধরন তা মেলানো হয় না।"""
    want = {"pdf": "pdf"}.get(extension(f.name), "image")
    if real_kind(f) != want:
        raise ValidationError("ফাইলটি আসল ছবি বা PDF নয়। ঠিক ফাইলটি বেছে নিয়ে আবার দিন।")
