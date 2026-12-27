from django.contrib.admin import AdminSite
from django.contrib.auth.views import redirect_to_login
from django.core.exceptions import PermissionDenied
from django.shortcuts import resolve_url
from django.urls import reverse


class OfficeAdminSite(AdminSite):
    """অফিস প্যানেল (/office/)। পাসওয়ার্ডের পর 2FA কোড না দিলে কোনো পেজই খোলে না।

    নিজের লগইন ফর্ম নেই, সাইটের লগইন পেজে পাঠায়; তাই ভুল চেষ্টার সীমা এখানেও খাটে।
    """

    def has_permission(self, request):
        from accounts.permissions import is_verified_staff
        return request.user.is_active and is_verified_staff(request.user)

    def login(self, request, extra_context=None):
        target = request.GET.get("next") or reverse("admin:index")
        if not request.user.is_authenticated:
            return redirect_to_login(target, resolve_url("accounts:login"))
        if not request.user.is_staff:
            raise PermissionDenied
        if not self.has_permission(request):
            return redirect_to_login(target, resolve_url("accounts:two_factor"))
        return super().login(request, extra_context)
