from django.contrib import admin

from .admin_mixins import AuditAdmin
from .models import Notification, SiteSetting

admin.site.site_header = "হোমল্যাব বিডি অফিস প্যানেল"
admin.site.site_title = "Homelab BD"
admin.site.index_title = "সব তথ্য এক জায়গায়"


@admin.register(SiteSetting)
class SiteSettingAdmin(AuditAdmin):
    list_display = ("name", "value", "status_tag", "updated_at")
    search_fields = ("name",)


@admin.register(Notification)
class NotificationAdmin(AuditAdmin):
    list_display = ("message", "audience", "user", "is_read", "created_at")
    list_filter = ("audience", "is_read")
    search_fields = ("message",)
