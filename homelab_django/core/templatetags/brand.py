"""ব্র্যান্ড গাইডলাইনের ছোট নিয়মগুলোর টেমপ্লেট ফিল্টার।"""
from django import template

register = template.Library()

_BN = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")


@register.filter
def bn(value):
    """বাক্যের ভেতরের সংখ্যা বাংলায় দেখায়: 420 -> ৪২০। (ফোন, আইডি ও দামে ইংরেজি সংখ্যাই থাকে।)"""
    return str(value).translate(_BN)
