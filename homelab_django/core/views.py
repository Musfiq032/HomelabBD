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
        "labs": Lab.objects.filter(status=Status.ACTIVE),
        "service_count": Service.objects.active().count(),
    }
    return render(request, "core/home.html", context)


def faq(request):
    return render(request, "core/faq.html")


def terms(request):
    return render(request, "core/terms.html")


def privacy(request):
    return render(request, "core/privacy.html")
