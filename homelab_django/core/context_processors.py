from django.conf import settings


def site(request):
    """সব টেমপ্লেটে site_name, site_phone ও কার্টে কয়টি আইটেম আছে তা পাওয়া যায়।"""
    cart = request.session.get("cart", {})
    return {
        "site_name": settings.SITE_NAME,
        "site_name_en": settings.SITE_NAME_EN,
        "site_phone": settings.SITE_PHONE,
        "cart_count": len(cart.get("services", [])) + (1 if cart.get("package") else 0),
    }
