from django.conf import settings


def site(request):
    """সব টেমপ্লেটে site_name, site_phone ও কার্টে কয়টি আইটেম আছে তা পাওয়া যায়।"""
    cart = request.session.get("cart", {})
    return {
        "site_name": settings.SITE_NAME,
        "site_name_en": settings.SITE_NAME_EN,
        "site_phone": settings.SITE_PHONE,
        "can_finance": _has(request, "FINANCE_ROLES"),
        "can_reports": _has(request, "ORDER_REPORT_ROLES"),
        "can_hr": _has(request, "HR_ROLES"),
        "can_marketing": _has(request, "MARKETING_ROLES"),
        "cart_count": len(cart.get("services", [])) + (1 if cart.get("package") else 0),
    }


def _has(request, roles_name):
    """স্টাফ মেনুতে কোন লিংক দেখাবে (staff/decorators.py-র রোলের তালিকা অনুযায়ী)।"""
    from staff import decorators
    user = getattr(request, "user", None)
    return bool(user) and decorators.has_role(user, getattr(decorators, roles_name))
