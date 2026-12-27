"""স্টাফ প্যানেলের দরজা। কোন রোল কী পারবে তা accounts/permissions.py-তে।"""
from functools import wraps

from django.contrib.auth.decorators import login_required
from django.contrib.auth.views import redirect_to_login
from django.core.exceptions import PermissionDenied
from django.shortcuts import resolve_url

from accounts.models import User
from accounts.permissions import has_role, is_verified_staff


def _guard(allowed):
    """লগইন, তারপর (স্টাফ হলে) 2FA, তারপর রোল। প্রতিটি রিকোয়েস্টে সার্ভারে যাচাই হয়।"""
    def deco(view):
        @login_required
        @wraps(view)
        def wrapper(request, *args, **kwargs):
            if request.user.is_staff and not is_verified_staff(request.user):
                return redirect_to_login(request.get_full_path(), resolve_url("accounts:two_factor"))
            if not allowed(request.user):
                raise PermissionDenied
            return view(request, *args, **kwargs)
        return wrapper
    return deco


def roles_required(roles):
    """2FA করা স্টাফ, আর রোল roles-এর মধ্যে (সুপারইউজার সব পারেন)।"""
    return _guard(lambda user: has_role(user, roles))


def require_role(user, roles):
    """একই পেজের ভেতরে আলাদা কাজের আলাদা অনুমতি (যেমন অর্ডার দেখা যায়, কিন্তু রিফান্ড দেওয়া যায় না)।"""
    if not has_role(user, roles):
        raise PermissionDenied


staff_required = _guard(is_verified_staff)
# সংগ্রহকারীদের staff অনুমতি নেই, তাঁরা শুধু নিজের কাজের তালিকা দেখেন
provider_or_staff_required = _guard(lambda user: user.is_staff or user.role == User.Role.PROVIDER)
