from django.contrib import admin

from .models import District, Division, Thana


@admin.register(Division)
class DivisionAdmin(admin.ModelAdmin):
    list_display = ("name", "bn_name")
    search_fields = ("name", "bn_name")


@admin.register(District)
class DistrictAdmin(admin.ModelAdmin):
    list_display = ("name", "bn_name", "division", "is_serviceable")
    list_filter = ("division", "is_serviceable")
    list_editable = ("is_serviceable",)
    search_fields = ("name", "bn_name")


@admin.register(Thana)
class ThanaAdmin(admin.ModelAdmin):
    list_display = ("name", "bn_name", "district", "is_serviceable")
    list_filter = ("district", "is_serviceable")
    list_editable = ("is_serviceable",)
    search_fields = ("name", "bn_name")
