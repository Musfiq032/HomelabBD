from django.contrib import admin

from core.admin_mixins import AuditAdmin

from .models import Report, ReportDispatch


@admin.register(Report)
class ReportAdmin(AuditAdmin):
    list_display = ("order", "file", "created_at")
    search_fields = ("order__order_id", "order__contact_no")
    filter_horizontal = ("services",)


@admin.register(ReportDispatch)
class ReportDispatchAdmin(AuditAdmin):
    list_display = ("order", "delivery_method", "created_at")
    list_filter = ("delivery_method",)
    search_fields = ("order__order_id",)
