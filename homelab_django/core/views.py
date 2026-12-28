from django.db.models import Count, Min
from django.shortcuts import render
from django.urls import reverse

from catalog.models import Banner, Lab, Package, Service
from core.models import Status
from orders.cart import setting_amount

from .faq import faq_groups


def lab_routes(labs):
    """হিরোর ইনফোগ্রাফিকের দাগ: মাঝখান (x=300) থেকে প্রতিটি ল্যাবের কলামে, আবার মাঝখানে। দৃশ্যের মাপ 600 x 80।"""
    for i, lab in enumerate(labs):
        x = round(600 * (i + .5) / len(labs))
        lab.route_in = f"M300 0C300 48 {x} 32 {x} 80"
        lab.route_out = f"M{x} 0C{x} 48 300 32 300 80"
    return labs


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
    # দাম আছে এমন ল্যাব, আর সেখানে কয়টি টেস্ট করানো যায়
    labs = lab_routes(list(
        Lab.objects.filter(status=Status.ACTIVE, prices__price__gt=0, prices__service__in=Service.objects.active())
        .annotate(tests=Count("prices__service", distinct=True)).order_by("-tests")[:4]))
    context = {
        "compare": compare,
        "collection_charge": setting_amount("Collection charge", "200"),
        "material_cost": setting_amount("Material cost", "50"),
        "banners": Banner.objects.active(),
        "popular_services": popular,
        "packages": Package.objects.active().select_related("lab", "category").prefetch_related("services"),
        "labs": labs,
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
