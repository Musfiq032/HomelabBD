"""সাইটের সব URL এখান থেকে শুরু। প্রতিটি অ্যাপের নিজের urls.py আছে।"""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.contrib.sitemaps.views import sitemap
from django.urls import include, path

from core.sitemaps import SITEMAPS
from core.views import robots_txt

urlpatterns = [
    path("robots.txt", robots_txt),
    path("sitemap.xml", sitemap, {"sitemaps": SITEMAPS}, name="sitemap"),
    path("office/", admin.site.urls),  # স্টাফ প্যানেল (Django Admin)
    path("accounts/", include("accounts.urls")),
    path("staff/finance/", include("finance.urls")),  # হিসাব ও রিপোর্ট
    path("staff/hr/", include("hr.urls")),  # কর্মচারী, বেতন, বোনাস
    path("staff/marketing/", include("marketing.urls")),  # SMS মার্কেটিং
    path("staff/", include("staff.urls")),  # প্রতিদিনের কাজের স্টাফ প্যানেল
    path("", include("reports.urls")),  # রিপোর্ট/প্রেসক্রিপশন ফাইল (অনুমতি যাচাই করে)
    path("", include("orders.urls")),
    path("", include("catalog.urls")),
    path("", include("core.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
