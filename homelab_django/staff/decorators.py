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
