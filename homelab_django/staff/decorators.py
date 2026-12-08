from functools import wraps

from django.contrib.auth.decorators import login_required
from django.core.exceptions import PermissionDenied

from accounts.models import User


def staff_required(view):
    """শুধু স্টাফরা (is_staff) ঢুকতে পারবে। লগইন না থাকলে লগইন পেজে পাঠায়।"""
    @login_required
    @wraps(view)
    def wrapper(request, *args, **kwargs):
        if not request.user.is_staff:
            raise PermissionDenied
        return view(request, *args, **kwargs)
    return wrapper


def provider_or_staff_required(view):
    @login_required
    @wraps(view)
    def wrapper(request, *args, **kwargs):
        if not (request.user.is_staff or request.user.role == User.Role.PROVIDER):
            raise PermissionDenied
        return view(request, *args, **kwargs)
    return wrapper


# পুরনো সাইটের রিপোর্ট মেনুতে যে রোল যে রিপোর্ট দেখত, সেই নিয়ম
FINANCE_ROLES = {User.Role.SUPER_ADMIN, User.Role.ADMIN, User.Role.ACCOUNT_ADMIN}
ORDER_REPORT_ROLES = FINANCE_ROLES | {User.Role.HR_ADMIN, User.Role.RENT_COLLECTOR}
HR_ROLES = FINANCE_ROLES | {User.Role.HR_ADMIN}
MARKETING_ROLES = {User.Role.SUPER_ADMIN, User.Role.ADMIN}


def has_role(user, roles):
    return user.is_authenticated and user.is_staff and (user.is_superuser or user.role in roles)


def roles_required(roles):
    """স্টাফ হতে হবে, আর রোল roles-এর মধ্যে থাকতে হবে (সুপারইউজার সব পারেন)।"""
    def deco(view):
        @login_required
        @wraps(view)
        def wrapper(request, *args, **kwargs):
            if not has_role(request.user, roles):
                raise PermissionDenied
            return view(request, *args, **kwargs)
        return wrapper
    return deco
