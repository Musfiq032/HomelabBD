from django.contrib.admin import AdminSite
from django.contrib.auth.views import redirect_to_login
from django.core.exceptions import PermissionDenied
from django.shortcuts import resolve_url
from django.urls import reverse

# অফিস প্যানেলের মেনুতে কোন ভাগ আগে আসবে আর তার আইকন (templates/partials/icon.html)। এখানে না থাকলে সবার শেষে বসে
APPS = {"orders": "list", "reports": "report", "catalog": "tube", "accounts": "users", "finance": "wallet", "hr": "cal",
        "marketing": "sms", "locations": "pin", "core": "gear", "auth": "lock"}
# ড্যাশবোর্ডের ওপরে যেগুলোর মোট সংখ্যা দেখায়
TOTALS = ("orders.Order", "catalog.Service", "catalog.Package", "catalog.Lab", "accounts.User")


class OfficeAdminSite(AdminSite):
    """অফিস প্যানেল (/office/)। পাসওয়ার্ডের পর 2FA কোড না দিলে কোনো পেজই খোলে না।

    নিজের লগইন ফর্ম নেই, সাইটের লগইন পেজে পাঠায়; তাই ভুল চেষ্টার সীমা এখানেও খাটে।
    দেখতে স্টাফ প্যানেলের মতোই: templates/admin/, static/css/office.css।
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

    def each_context(self, request):
        return {**super().each_context(request), "office": True}

    def get_app_list(self, request, app_label=None):
        """মেনুর ক্রম কাজের গুরুত্ব অনুযায়ী (Django নামের বর্ণক্রমে সাজায়); মডেলগুলো admin.py-তে যে ক্রমে লেখা।"""
        apps = self._build_app_dict(request, app_label)
        order = list(APPS)
        for label, app in apps.items():
            app["icon"] = APPS.get(label, "gear")
        return sorted(apps.values(), key=lambda a: order.index(a["app_label"]) if a["app_label"] in APPS else len(order))

    def index(self, request, extra_context=None):
        totals = []
        for model, model_admin in self._registry.items():
            if model._meta.label in TOTALS and model_admin.has_view_permission(request):
                totals.append({
                    "label": model._meta.label, "name": model._meta.verbose_name_plural, "n": model.objects.count(),
                    "icon": APPS[model._meta.app_label],
                    "url": reverse(f"admin:{model._meta.app_label}_{model._meta.model_name}_changelist")})
        totals.sort(key=lambda t: TOTALS.index(t["label"]))
        return super().index(request, {"totals": totals, **(extra_context or {})})
