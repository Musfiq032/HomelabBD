from django.db.models import Min
from django.shortcuts import render
from django.urls import reverse

from catalog.models import Banner, Lab, Package, Service
from core.models import Status
from orders.cart import setting_amount


def home(request):
    """হোম পেজ। Next.js-এর (client)/page.tsx-এর বদলে।

    এখানে ডাটাবেস থেকে তথ্য নিয়ে সরাসরি টেমপ্লেটে পাঠাই; আলাদা API কল লাগে না।
    """
    popular = (Service.objects.active()
               .annotate(min_price=Min("prices__price"))
               .filter(min_price__gt=0)
               .select_related("group")
               .order_by("-book_count", "name")[:7])
    # "ল্যাবভেদে দাম" অংশের জাভাস্ক্রিপ্ট এই তালিকা পড়ে (templates/core/home.html-এ json_script)
    compare = [{
        "name": s.name, "sample": s.sample_type, "days": s.report_days, "url": s.get_absolute_url(),
        "add": reverse("orders:cart_add_service", args=[s.pk]),
        "prices": [{"id": p.lab_id, "lab": p.lab.name, "price": int(p.price)} for p in s.active_prices()],
    } for s in popular]
    # যেগুলোর দাম ল্যাবভেদে আলাদা সেগুলো আগে, নইলে তুলনা চোখে পড়ে না
    pairs = sorted(zip(popular, compare), key=lambda x: len({p["price"] for p in x[1]["prices"]}) < 2)
    popular, compare = [s for s, _ in pairs], [c for _, c in pairs]
    # দামের ছক: সারিতে টেস্ট, কলামে ল্যাব। দাম আলাদা হলে সবচেয়ে কমটা চিহ্নিত থাকে
    names = {p["id"]: p["lab"] for c in compare for p in c["prices"]}
    table_labs = sorted(names.items(), key=lambda x: x[1])
    price_table = []
    for service, item in zip(popular, compare):
        by_lab = {p["id"]: p["price"] for p in item["prices"]}
        low = min(by_lab.values()) if len(set(by_lab.values())) > 1 else None
        price_table.append({"service": service, "add": item["add"], "cells": [
            {"id": pk, "lab": lab, "price": by_lab.get(pk), "low": low is not None and by_lab.get(pk) == low}
            for pk, lab in table_labs]})
    context = {
        "compare": compare,
        "table_labs": [lab for _, lab in table_labs],
        "price_table": price_table,
        "collection_charge": setting_amount("Collection charge", "200"),
        "material_cost": setting_amount("Material cost", "50"),
        "banners": Banner.objects.active(),
        "popular_services": popular,
        "packages": Package.objects.active().select_related("lab", "category").prefetch_related("services"),
        "labs": Lab.objects.filter(status=Status.ACTIVE, prices__isnull=False).distinct(),  # দাম আছে এমন ল্যাব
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
