"""কোন রোল কী পারবে, তার একমাত্র তালিকা। নিয়ম বদলাতে হলে শুধু এই ফাইল বদলান।

নীতি: যার যেটুকু কাজ, শুধু সেটুকু অনুমতি। তালিকায় নাম না থাকলে অনুমতি নেই। সুপারইউজার সব পারেন।
ভিউ (সার্ভার) আর মেনু/বাটন (টেমপ্লেট) দুটোই এখান থেকে দেখে; বাটন লুকানো শুধু সুবিধার জন্য, আসল যাচাই ভিউয়ে।
"""
from .models import User

R = User.Role

FINANCE_ROLES = {R.SUPER_ADMIN, R.ADMIN, R.ACCOUNT_ADMIN}          # আয়, খরচ, মার্জিন, সংগ্রহকারীর বিল
MONEY_ROLES = FINANCE_ROLES | {R.RENT_COLLECTOR}                   # পেমেন্ট নেওয়া, রিফান্ড, অর্ডার বাতিল
ORDER_WORK_ROLES = MONEY_ROLES | {R.GENERAL_USER}                  # ফোনের অর্ডার, অবস্থা বদল, সংগ্রহকারী দেওয়া
REPORT_WORK_ROLES = MONEY_ROLES | {R.REPORT_PROCESSOR}             # রিপোর্ট আপলোড, পাঠানো, মোছা
ORDER_VIEW_ROLES = ORDER_WORK_ROLES | REPORT_WORK_ROLES            # রোগীর তথ্য, রিপোর্ট ও প্রেসক্রিপশন দেখা
ORDER_REPORT_ROLES = MONEY_ROLES | {R.HR_ADMIN}                    # হিসাবের পেজের অর্ডার-রিপোর্ট
HR_ROLES = FINANCE_ROLES | {R.HR_ADMIN}                            # কর্মচারী, বেতন, বোনাস
MARKETING_ROLES = {R.SUPER_ADMIN, R.ADMIN}                         # SMS মার্কেটিং


def is_verified_staff(user):
    """স্টাফ, আর এই লগইনে 2FA কোড দিয়েছেন। is_verified() বসায় OTPMiddleware; না থাকলে যাচাই হয়নি ধরা হয়।"""
    return bool(user.is_authenticated and user.is_staff and getattr(user, "is_verified", bool)())


def has_role(user, roles):
    return is_verified_staff(user) and (user.is_superuser or user.role in roles)
