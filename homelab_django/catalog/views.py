from django.core.paginator import Paginator
from django.db.models import Count, Min, Q
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, render

from core.models import Status

from .models import Package, Service, ServiceGroup
from .search import search_q


def service_list(request):
    """সব টেস্ট: সার্চ (?q=) আর গ্রুপ ফিল্টার (?group=) সহ, প্রতি পেজে ২৪টি।"""
    q = request.GET.get("q", "").strip()
    group_id = request.GET.get("group", "")

    services = (Service.objects.active().select_related("group")
                .annotate(min_price=Min("prices__price")).order_by("name"))
    if q:
        services = services.filter(search_q(q))
    selected_group = None
    if group_id.isdigit():
        selected_group = ServiceGroup.objects.filter(pk=group_id).first()
        services = services.filter(group_id=group_id)

    groups = (ServiceGroup.objects.filter(type=ServiceGroup.Type.SERVICE, status=Status.ACTIVE)
              .annotate(n=Count("services", filter=Q(services__status=Status.ACTIVE)))
              .filter(n__gt=0))

    page_obj = Paginator(services, 24).get_page(request.GET.get("page"))
    params = request.GET.copy()
    params.pop("page", None)
    return render(request, "catalog/service_list.html", {
        "page_obj": page_obj,
        "groups": groups,
        "selected_group": selected_group,
        "q": q,
        "total": page_obj.paginator.count,
        "querystring": (params.urlencode() + "&") if params else "",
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
    related = (Service.objects.active().filter(group=service.group).exclude(pk=service.pk)
               .annotate(min_price=Min("prices__price"))[:4]) if service.group else []
    return render(request, "catalog/service_detail.html", {
        "service": service,
        "prices": list(service.active_prices()),
        "packages": service.packages.filter(status=Status.ACTIVE).select_related("lab")[:3],
        "related": related,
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
