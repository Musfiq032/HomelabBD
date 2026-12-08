"""Google-এর জন্য সাইটম্যাপ (/sitemap.xml): পাবলিক পেজ, সব সক্রিয় টেস্ট ও প্যাকেজ।"""
from django.contrib.sitemaps import Sitemap
from django.urls import reverse

from catalog.models import Package, Service


class StaticSitemap(Sitemap):
    changefreq = "weekly"
    priority = 0.8

    def items(self):
        return ["core:home", "catalog:service_list", "catalog:package_list", "orders:upload_prescription",
                "core:faq", "core:terms", "core:privacy"]

    def location(self, item):
        return reverse(item)


class ServiceSitemap(Sitemap):
    changefreq = "weekly"
    priority = 0.6

    def items(self):
        return Service.objects.active().order_by("name")

    def lastmod(self, obj):
        return obj.updated_at


class PackageSitemap(Sitemap):
    changefreq = "weekly"
    priority = 0.7

    def items(self):
        return Package.objects.active().order_by("name")

    def lastmod(self, obj):
        return obj.updated_at


SITEMAPS = {"pages": StaticSitemap, "tests": ServiceSitemap, "packages": PackageSitemap}
