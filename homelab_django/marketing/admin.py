from django.contrib import admin

from core.admin_mixins import AuditAdmin

from .models import SMSDraft, SMSLog


@admin.register(SMSDraft)
class SMSDraftAdmin(AuditAdmin):
    list_display = ("title", "status_tag", "updated_at")


@admin.register(SMSLog)
class SMSLogAdmin(AuditAdmin):
    list_display = ("created_at", "total_numbers", "sms_count", "is_success")
    search_fields = ("numbers", "message")
