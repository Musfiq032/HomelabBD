"""ব্র্যান্ড গাইডলাইনের ছোট নিয়মগুলোর টেমপ্লেট ফিল্টার।"""
from django import template

register = template.Library()

_BN = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")


@register.filter
def bn(value):
    """বাক্যের ভেতরের সংখ্যা বাংলায় দেখায়: 420 -> ৪২০। (ফোন, আইডি ও দামে ইংরেজি সংখ্যাই থাকে।)"""
    return str(value).translate(_BN)


@register.filter
def text_lang(value):
    """লেখায় বাংলা অক্ষর থাকলে "bn", না থাকলে "en" (lang="" এর জন্য, স্ক্রিন রিডার যেন ঠিক উচ্চারণ করে)।"""
    return "bn" if any("\u0980" <= ch <= "\u09ff" for ch in str(value)) else "en"


@register.filter
def taka(value):
    """টাকার অঙ্ক দেশি নিয়মে কমা দিয়ে: 115450 হয় 1,15,450।"""
    if value in (None, ""):
        return ""
    number = round(float(value))
    digits, tail = str(abs(number)), ""
    if len(digits) > 3:
        digits, tail = digits[:-3], "," + digits[-3:]
        while len(digits) > 2:
            digits, tail = digits[:-2], "," + digits[-2:] + tail
    return ("-" if number < 0 else "") + digits + tail
