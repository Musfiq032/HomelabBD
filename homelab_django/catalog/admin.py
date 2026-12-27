from django.contrib import admin

from core.admin_mixins import AuditAdmin

from .models import Banner, Lab, LabPrice, Package, Service, ServiceDivision, ServiceGroup


@admin.register(Lab)
class LabAdmin(AuditAdmin):
    list_display = ("name", "code", "address", "status_tag")
    list_filter = ("status",)
    search_fields = ("name", "code")


@admin.register(ServiceDivision)
class ServiceDivisionAdmin(AuditAdmin):
    list_display = ("name", "status_tag")


@admin.register(ServiceGroup)
class ServiceGroupAdmin(AuditAdmin):
    list_display = ("name", "type", "status_tag")
    list_filter = ("type", "status")
    search_fields = ("name",)


class LabPriceInline(admin.TabularInline):
    """টেস্টের পেজেই নিচে ল্যাবভিত্তিক দামের টেবিল।"""

    model = LabPrice
    extra = 0
    fields = ("lab", "lab_code", "price", "b2b_price", "agent_price", "discount")


@admin.register(Service)
class ServiceAdmin(AuditAdmin):
    list_display = ("code", "name", "group", "sample_type", "lowest_price", "call_only", "status_tag")
    list_display_links = ("code", "name")
    list_filter = ("status", "call_only", "group", "division", "sample_type")
    search_fields = ("name", "code", "prices__lab_code")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [LabPriceInline]

    @admin.display(description="সর্বনিম্ন দাম")
    def lowest_price(self, obj):
        return obj.lowest_price


@admin.register(LabPrice)
class LabPriceAdmin(admin.ModelAdmin):
    list_display = ("service", "lab", "lab_code", "price", "b2b_price", "margin")
    list_filter = ("lab",)
    search_fields = ("service__name", "lab_code")
    list_editable = ("price", "b2b_price")
    autocomplete_fields = ("service",)

    @admin.display(description="মার্জিন")
    def margin(self, obj):
        return obj.margin


@admin.register(Package)
class PackageAdmin(AuditAdmin):
    list_display = ("name", "lab", "category", "discount_percentage", "status_tag", "book_count")
    list_filter = ("status", "lab", "category")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}
    filter_horizontal = ("services",)


@admin.register(Banner)
class BannerAdmin(AuditAdmin):
    list_display = ("title", "link", "sort_order", "status")
    list_editable = ("sort_order", "status")
