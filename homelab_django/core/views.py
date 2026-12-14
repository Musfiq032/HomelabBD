from django.db.models import Min
from django.shortcuts import render

from catalog.models import Banner, Lab, Package, Service
from core.models import Status


def home(request):
    """হোম পেজ। Next.js-এর (client)/page.tsx-এর বদলে।

    এখানে ডাটাবেস থেকে তথ্য নিয়ে সরাসরি টেমপ্লেটে পাঠাই; আলাদা API কল লাগে না।
    """
    popular = (Service.objects.active()
               .annotate(min_price=Min("prices__price"))
               .select_related("group")
               .order_by("-book_count", "name")[:8])
    context = {
        "banners": Banner.objects.active(),
        "popular_services": popular,
        "packages": Package.objects.active().select_related("lab", "category")[:6],
        "labs": Lab.objects.filter(status=Status.ACTIVE,  # চালু টেস্টের দাম আছে এমন ল্যাব
                                   prices__service__status=Status.ACTIVE).distinct(),
        "service_count": Service.objects.active().count(),
    }
    return render(request, "core/home.html", context)


def faq(request):
    return render(request, "core/faq.html")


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
