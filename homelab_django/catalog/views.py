from django.core.paginator import Paginator
from django.db.models import Count, Min, Q
from django.shortcuts import get_object_or_404, render

from core.models import Status

from .models import Package, Service, ServiceGroup


def service_list(request):
    """সব টেস্ট: সার্চ (?q=) আর গ্রুপ ফিল্টার (?group=) সহ, প্রতি পেজে ২৪টি।"""
    q = request.GET.get("q", "").strip()
    group_id = request.GET.get("group", "")

    services = (Service.objects.active().select_related("group")
                .annotate(min_price=Min("prices__price")).order_by("name"))
    if q:
        services = services.filter(Q(name__icontains=q) | Q(description__icontains=q))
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


def service_detail(request, slug):
    service = get_object_or_404(Service.objects.active().select_related("group", "division"), slug=slug)
    related = (Service.objects.active().filter(group=service.group).exclude(pk=service.pk)
               .annotate(min_price=Min("prices__price"))[:4]) if service.group else []
    return render(request, "catalog/service_detail.html", {
        "service": service,
        "prices": service.active_prices(),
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
