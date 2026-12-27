from django.conf import settings


def site(request):
    """সব টেমপ্লেটে brand_name, site_phone ও কার্টে কয়টি আইটেম আছে তা পাওয়া যায়।

    নাম "brand_name", "site_name" না: Django-র লগইন/পাসওয়ার্ড পেজ নিজের site_name (ডোমেইন)
    দিয়ে ওটা ঢেকে দেয়, তখন লোগোর পাশে "homelabbd.amcghbd.org" দেখাত।"""
    cart = request.session.get("cart", {})
    return {
        "brand_name": settings.SITE_NAME,
        "site_name_en": settings.SITE_NAME_EN,
        "site_phone": settings.SITE_PHONE,
        "social_login": settings.SOCIAL_LOGIN,
        "can_finance": _has(request, "FINANCE_ROLES"),
        "can_money": _has(request, "MONEY_ROLES"),
        "can_orders": _has(request, "ORDER_VIEW_ROLES"),
        "can_order_work": _has(request, "ORDER_WORK_ROLES"),
        "can_report_work": _has(request, "REPORT_WORK_ROLES"),
        "can_reports": _has(request, "ORDER_REPORT_ROLES"),
        "can_hr": _has(request, "HR_ROLES"),
        "can_marketing": _has(request, "MARKETING_ROLES"),
        "cart_count": len(cart.get("services", [])) + (1 if cart.get("package") else 0),
    }


def _has(request, roles_name):
    """স্টাফ মেনুতে কোন লিংক দেখাবে (accounts/permissions.py-র রোলের তালিকা অনুযায়ী)।"""
    from accounts import permissions
    user = getattr(request, "user", None)
    return bool(user) and permissions.has_role(user, getattr(permissions, roles_name))
