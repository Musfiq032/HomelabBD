"""ব্যক্তিগত ফাইলের স্টোরেজ (রিপোর্ট, প্রেসক্রিপশন)।

MEDIA_ROOT-এর ফাইল যে কেউ লিংক জানলে খুলতে পারে। এই স্টোরেজের ফাইলের কোনো পাবলিক URL নেই;
দেখাতে হলে reports/views.py-র মতো একটি ভিউ লাগবে যেটা আগে অনুমতি যাচাই করে।
"""
import os

from django.conf import settings
from django.core.files.storage import FileSystemStorage


class PrivateStorage(FileSystemStorage):
    # ফোল্ডার প্রতিবার settings থেকে পড়া হয়, যাতে .env বা টেস্টে বদলালে সাথে সাথে কাজ করে
    @property
    def base_location(self):
        return str(settings.PRIVATE_MEDIA_ROOT)

    @property
    def location(self):
        return os.path.abspath(self.base_location)

    @property
    def base_url(self):
        return None


def private_storage():
    # মডেলে ফাংশন দেওয়া হয়েছে যাতে মাইগ্রেশনে সার্ভারের পাথ লেখা না হয়ে যায়
    return PrivateStorage()
