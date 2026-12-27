from django.core.paginator import Paginator
from django.db.models import Count, Min, Q
from django.http import JsonResponse, QueryDict
from django.shortcuts import get_object_or_404, render
from django.urls import reverse

from core.models import Status
from orders.cart import Cart, setting_amount

from .filters import PACKAGE_TOPICS, TOPICS, PackageFilter, ServiceFilter
from .models import Package, Service
from .samples import SAMPLE_INFO
from .search import search_q


def service_list(request):
    """সব টেস্ট: সার্চ (?q=), ফিল্টার (?group= ?lab= ?price= ?days= ?sample=) ও সাজানো (?sort=), প্রতি পেজে ২৪টি।"""
    f = ServiceFilter(request.GET)
    page_obj = Paginator(f.results(), 24).get_page(request.GET.get("page"))
    return render(request, "catalog/service_list.html", {
        **f.context(TOPICS, "group"),
        "list_url": reverse("catalog:service_list"),
        "page_obj": page_obj,
        "total": page_obj.paginator.count,
        "lab": f.on["lab"][0] if len(f.on["lab"]) == 1 else "",
        "in_cart": Cart(request).service_ids(),
    })


def service_suggest(request):
    """সার্চ বক্সে লিখতে লিখতে ৬টি পর্যন্ত মিল দেখায় (static/js/site.js থেকে ডাকা হয়)।"""
    q = request.GET.get("q", "")[:100].strip()
    if len(q) < 2:
        return JsonResponse({"results": []})
    rows = list(Service.objects.active().filter(search_q(q)).annotate(min_price=Min("prices__price"))
                .order_by("-book_count", "name")[:60])
    # নামের শুরুতে মিললে আগে, তারপর নামের ভেতরে, তারপর বিবরণ বা গ্রুপে মিল
    low = q.lower()
    rows.sort(key=lambda s: 0 if s.name.lower().startswith(low) else 1 if low in s.name.lower() else 2)
    return JsonResponse({"results": [
        {"name": s.name, "url": s.get_absolute_url(), "price": int(s.min_price) if s.min_price else None}
        for s in rows[:6]]})


def service_detail(request, slug):
    service = get_object_or_404(Service.objects.active().select_related("group", "division"), slug=slug)
    on = Q(prices__lab__status=Status.ACTIVE)
    related = (Service.objects.active().filter(group=service.group).exclude(pk=service.pk).select_related("group")
               .annotate(min_price=Min("prices__price", filter=on), lab_count=Count("prices", filter=on))
               .filter(lab_count__gt=0).order_by("-book_count", "name")[:4]) if service.group else []
    collection, material = setting_amount("Collection charge", "200"), setting_amount("Material cost", "50")
    prices = list(service.active_prices())
    return render(request, "catalog/service_detail.html", {
        "service": service,
        "about": service.about(),
        "sources": service.sources(),
        "sample": SAMPLE_INFO[service.sample_tube],
        "prices": prices,
        "same_price": len({p.price for p in prices}) < 2,
        "collection_charge": collection,
        "material_cost": material,
        "extra": collection + material,
        "first_total": prices[0].price + collection + material if prices else None,
        "packages": (service.packages.filter(status=Status.ACTIVE).select_related("lab")
                     .prefetch_related("services")[:2]),
        "related": related,
        "in_cart": Cart(request).service_ids(),
    })


def package_list(request):
    """সব প্যাকেজ: সার্চ, ফিল্টার (?category= ?price= ?topic= ?lab=), সাজানো ও পাশাপাশি তুলনা।"""
    f = PackageFilter(request.GET)
    rows = f.results()
    everything = PackageFilter(QueryDict("")).results()
    return render(request, "catalog/package_list.html", {
        **f.context(PACKAGE_TOPICS, "category"),
        "list_url": reverse("catalog:package_list"),
        "packages": rows,
        "total": len(rows),
        "cart_package": Cart(request).data["package"],
        # "পাশাপাশি মিলিয়ে দেখুন" অংশের জাভাস্ক্রিপ্ট এটি পড়ে
        "compare": [{"id": p.pk, "name": p.name, "url": p.get_absolute_url(), "lab": p.lab.name, "price": int(p.now),
                     "regular": int(p.regular), "days": p.days, "tests": [s.name for s in p.tests]} for p in everything],
    })


def package_detail(request, slug):
    package = get_object_or_404(Package.objects.active().select_related("lab", "category")
                                .prefetch_related("services__group"), slug=slug).for_card()
    collection, material = setting_amount("Collection charge", "200"), setting_amount("Material cost", "50")
    others = (Package.objects.active().exclude(pk=package.pk).select_related("lab", "category")
              .prefetch_related("services").order_by("-book_count", "name"))
    others = sorted(others, key=lambda p: p.category_id != package.category_id)[:3]  # একই ধরনেরগুলো আগে
    # কোন পাত্রে কোন কোন টেস্টের নমুনা
    samples = [{"tube": tube, "kind": tests[0].sample_kind, "info": SAMPLE_INFO[tube], "tests": tests}
               for tube, tests in ((t, [s for s in package.tests if s.sample_tube == t]) for t in package.tubes)]
    return render(request, "catalog/package_detail.html", {
        "package": package,
        "items": package.items_with_price(),
        "samples": samples,
        "fasting": [s.name for s in package.tests if s.needs_fasting],
        "collection_charge": collection,
        "material_cost": material,
        "total": package.now + collection + material,
        "others": [p.for_card() for p in others],
        "cart_package": Cart(request).data["package"],
    })
