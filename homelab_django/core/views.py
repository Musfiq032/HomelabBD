from django.db.models import Count, Min, Q
from django.shortcuts import render
from django.urls import reverse

from catalog.models import Banner, Package, Service, ServiceGroup
from core.models import Status
from orders.cart import setting_amount

from .faq import faq_groups


# হিরোর শরীরের মানচিত্র: গ্রুপের নাম (অ্যাডমিনে যেমন আছে) -> templates/core/_hero_body.html-এর অংশ
BODY_PARTS = {"Thyroid Disorders": "thyroid", "Heart Disease": "heart", "Diabetes": "pancreas",
              "Liver Disease": "liver", "Kidney Disease": "kidney", "Hematology": "blood"}


def body_map():
    """মানচিত্রের গ্রুপগুলো, কয়টি টেস্ট আছে তাসহ; যে গ্রুপে এখন টেস্ট নেই সেটি বাদ।"""
    groups = {g.name: g for g in ServiceGroup.objects.filter(
        type=ServiceGroup.Type.SERVICE, status=Status.ACTIVE, name__in=BODY_PARTS,
    ).annotate(tests=Count("services", filter=Q(services__status=Status.ACTIVE))).filter(tests__gt=0)}
    return [{"part": part, "group": groups[name]} for name, part in BODY_PARTS.items() if name in groups]


def home(request):
    """হোম পেজ। Next.js-এর (client)/page.tsx-এর বদলে।

    এখানে ডাটাবেস থেকে তথ্য নিয়ে সরাসরি টেমপ্লেটে পাঠাই; আলাদা API কল লাগে না।
    """
    popular = (Service.objects.active().filter(call_only=False)
               .annotate(min_price=Min("prices__price"))
               .filter(min_price__gt=0)
               .select_related("group")
               .order_by("-book_count", "name")[:7])
    # "ল্যাবভেদে দাম" অংশের জাভাস্ক্রিপ্ট এই তালিকা পড়ে (templates/core/home.html-এ json_script)
    compare = [{
        "name": s.name, "sample": s.sample_label, "days": s.report_days, "url": s.get_absolute_url(),
        "add": reverse("orders:cart_add_service", args=[s.pk]),
        "prices": [{"id": p.lab_id, "lab": p.lab.name, "price": int(p.price)} for p in s.active_prices()],
    } for s in popular]
    # যেগুলোর দাম ল্যাবভেদে আলাদা সেগুলো আগে, নইলে তুলনার বারগুলো সমান দেখায়
    pairs = sorted(zip(popular, compare), key=lambda x: len({p["price"] for p in x[1]["prices"]}) < 2)
    popular, compare = [s for s, _ in pairs], [c for _, c in pairs]
    context = {
        "compare": compare,
        "collection_charge": setting_amount("Collection charge", "200"),
        "material_cost": setting_amount("Material cost", "50"),
        "banners": Banner.objects.active(),
        "popular_services": popular,
        "packages": Package.objects.active().select_related("lab", "category").prefetch_related("services"),
        "body_map": body_map(),
        "service_count": Service.objects.active().count(),
    }
    return render(request, "core/home.html", context)


def faq(request):
    return render(request, "core/faq.html", {"groups": faq_groups()})


def terms(request):
    return render(request, "core/terms.html")


def privacy(request):
    return render(request, "core/privacy.html")


def robots_txt(request):
    """সার্চ ইঞ্জিনকে বলে কোন পেজ দেখবে না (স্টাফ, অফিস, কার্ট, অ্যাকাউন্ট)।"""
    from django.http import HttpResponse
    lines = ["User-agent: *", "Disallow: /office/", "Disallow: /staff/", "Disallow: /accounts/",
             "Disallow: /cart/", "Disallow: /checkout/", "Disallow: /orders/", "Disallow: /my-orders/",
             "Disallow: /reports/", "", f"Sitemap: {request.build_absolute_uri('/sitemap.xml')}", ""]
    return HttpResponse("\n".join(lines), content_type="text/plain")
