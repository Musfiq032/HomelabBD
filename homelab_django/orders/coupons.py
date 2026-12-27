from django.db.models import Q
from django.utils import timezone

from accounts import throttle
from core.http import client_ip

from .models import Coupon


class CouponError(Exception):
    pass


def check_coupon(code, user, amount):
    """কুপন ব্যবহার করা যাবে কি না যাচাই করে (coupon, ছাড়ের টাকা) দেয়। না গেলে CouponError।"""
    now = timezone.now()
    coupon = Coupon.objects.filter(code__iexact=(code or "").strip(), is_active=True).first()
    if not coupon:
        raise CouponError("কুপন কোডটি সঠিক নয়।")
    if (coupon.valid_from and now < coupon.valid_from) or (coupon.valid_to and now > coupon.valid_to):
        raise CouponError("এই কুপনের মেয়াদ নেই।")
    if amount < coupon.min_order_amount:
        raise CouponError(f"এই কুপনের জন্য কমপক্ষে ৳{coupon.min_order_amount:.0f} এর অর্ডার লাগবে।")
    if coupon.global_limit and coupon.usages.count() >= coupon.global_limit:
        raise CouponError("এই কুপন আর ব্যবহার করা যাবে না।")
    if coupon.target_users.exists() and not (user and user.is_authenticated
                                             and coupon.target_users.filter(pk=user.pk).exists()):
        raise CouponError("এই কুপন আপনার জন্য প্রযোজ্য নয়।")
    if user and user.is_authenticated and coupon.user_limit:
        used = coupon.usages.filter(Q(user=user)).count()
        if used >= coupon.user_limit:
            raise CouponError("আপনি এই কুপন আগেই ব্যবহার করেছেন।")
    return coupon, coupon.discount_for(amount)


def try_coupon(request, code, amount):
    """গ্রাহক কোড লিখলে এটি: check_coupon, সাথে ভুল কোডের সীমা, যাতে আন্দাজে কুপন বের করা না যায়।"""
    who = f"user:{request.user.pk}" if request.user.is_authenticated else client_ip(request)
    limits = throttle.per_ip("coupon", who, 20)
    if throttle.is_blocked(limits):
        raise CouponError(throttle.MESSAGE)
    try:
        return check_coupon(code, request.user, amount)
    except CouponError:
        throttle.record_failure(limits)
        raise
