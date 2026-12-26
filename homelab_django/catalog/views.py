from django.core.paginator import Paginator
from django.db.models import Count, Min, Q
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, render

from core.models import Status
from orders.cart import Cart, setting_amount

from .filters import SORTS, TOPICS, ServiceFilter
from .models import Package, Service, ServiceGroup
from .samples import SAMPLE_INFO
from .search import search_q


def service_list(request):
    """সব টেস্ট: সার্চ (?q=), ফিল্টার (?group= ?lab= ?price= ?days= ?sample=) ও সাজানো (?sort=), প্রতি পেজে ২৪টি।"""
    f = ServiceFilter(request.GET)
    facets = f.facets()
    page_obj = Paginator(f.results(), 24).get_page(request.GET.get("page"))
    chosen = [g for g in facets["group"] if g["on"]]
    by_name = {g["label"]: g["value"] for g in facets["group"]}
    query = f.url()
    return render(request, "catalog/service_list.html", {
        "page_obj": page_obj,
        "total": page_obj.paginator.count,
        "facets": facets,
        "chips": f.chips(facets),
        "sorts": SORTS,
        "sort": f.sort,
        "q": f.q,
        "group_title": chosen[0]["label"] if len(chosen) == 1 else "",
        "topics": [{"value": by_name[name], "label": label, "icon": icon, "on": [by_name[name]] == f.on["group"]}
                   for name, label, icon in TOPICS if name in by_name],
        "lab": f.on["lab"][0] if len(f.on["lab"]) == 1 else "",
        "in_cart": Cart(request).service_ids(),
        "here": query if len(query) > 1 else "",
        "querystring": query[1:] + "&" if len(query) > 1 else "",
    })


def service_suggest(request):
    """সার্চ বক্সে লিখতে লিখতে ৬টি পর্যন্ত মিল দেখায় (static/js/site.js থেকে ডাকা হয়)।"""
    q = request.GET.get("q", "").strip()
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
    category_id = request.GET.get("category", "")
    packages = Package.objects.active().select_related("lab", "category").prefetch_related("services")
    if category_id.isdigit():
        packages = packages.filter(category_id=category_id)
    categories = ServiceGroup.objects.filter(type=ServiceGroup.Type.PACKAGE, status=Status.ACTIVE)
    return render(request, "catalog/package_list.html", {
        "packages": packages,
        "categories": categories,
        "selected_category": int(category_id) if category_id.isdigit() else None,
    })


def package_detail(request, slug):
    package = get_object_or_404(Package.objects.active().select_related("lab", "category"), slug=slug)
    return render(request, "catalog/package_detail.html", {
        "package": package,
        "items": package.items_with_price(),
    })
