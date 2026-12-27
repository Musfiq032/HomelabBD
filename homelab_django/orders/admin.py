from django.contrib import admin
from django.utils import dateformat, timezone

from core.admin_mixins import AuditAdmin, tag

from .models import (Coupon, CouponUsage, Order, OrderItem, Payment, Prescription, ProviderAssignment, Rating,
                     Refund)


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    fields = ("service", "price", "b2b_price", "status", "report_status")
    autocomplete_fields = ("service",)


class PaymentInline(admin.TabularInline):
    model = Payment
    extra = 0
    fields = ("amount", "method", "type", "note", "created_at")
    readonly_fields = ("created_at",)


class AssignmentInline(admin.TabularInline):
    model = ProviderAssignment
    fk_name = "order"
    extra = 0
    fields = ("provider", "scheduled_date", "time_slot", "status", "amount", "is_paid")


@admin.register(Order)
class OrderAdmin(AuditAdmin):
    list_display = ("order_id", "patient_name", "contact_no", "lab", "total", "due", "status_tag", "payment_tag",
                    "collect_on", "made_at")
    payment_tag = tag("payment_status", "পেমেন্ট", "pay")
    list_filter = ("status", "payment_status", "source", "lab", "report_dispatch_status", "sample_collection_date",
                   "created_at")
    search_fields = ("order_id", "patient_name", "contact_no")
    # created_at (DateTimeField) দিয়ে date_hierarchy দিলে cPanel-এর MySQL-এ (টাইমজোন টেবিল নেই) পেজটি
    # 500 এরর দেয়। সংগ্রহের তারিখ DateField, তাই ওটাতে সমস্যা নেই। তৈরির তারিখ ফিল্টারে আছে।
    date_hierarchy = "sample_collection_date"
    readonly_fields = AuditAdmin.readonly_fields + ("order_id", "subtotal", "total", "received_amount", "due",
                                                    "refund_amount", "payment_status")
    autocomplete_fields = ("customer",)
    inlines = [OrderItemInline, PaymentInline, AssignmentInline]
    fieldsets = (
        ("অর্ডার", {"fields": ("order_id", "source", "type", "lab", "package", "customer", "status",
                               "sample_collection_date", "time_slot", "report_mode", "referred_by", "note")}),
        ("রোগী", {"fields": ("patient_name", ("age_years", "age_months", "age_days"), "gender", "contact_no",
                             "email", "district", "thana", "address")}),
        ("হিসাব", {"fields": ("subtotal", "discount_amount", "discount_percent", "collection_charge",
                              "material_cost", "total", "received_amount", "due", "refund_amount", "coupon",
                              "payment_status", "commission_status", "lab_bill_status",
                              "report_dispatch_status")}),
        ("সিস্টেম", {"classes": ("collapse",), "fields": AuditAdmin.readonly_fields}),
    )

    # তালিকাটি যাতে পাশে না বাড়ে, তাই তারিখ ছোট করে
    @admin.display(description="সংগ্রহ", ordering="sample_collection_date")
    def collect_on(self, obj):
        return dateformat.format(obj.sample_collection_date, "j M") if obj.sample_collection_date else "-"

    @admin.display(description="তৈরি", ordering="created_at")
    def made_at(self, obj):
        return dateformat.format(timezone.localtime(obj.created_at), "j M, H:i")

    def save_related(self, request, form, formsets, change):
        """আইটেম/পেমেন্ট সেভের পর টাকার হিসাব আবার করি।"""
        super().save_related(request, form, formsets, change)
        order = form.instance
        order.recalculate()
        order.save()


@admin.register(Coupon)
class CouponAdmin(AuditAdmin):
    list_display = ("code", "type", "value", "is_active", "valid_from", "valid_to", "global_limit")
    list_filter = ("is_active", "type")
    search_fields = ("code",)
    filter_horizontal = ("target_users",)


@admin.register(CouponUsage)
class CouponUsageAdmin(admin.ModelAdmin):
    list_display = ("coupon", "user", "order", "used_at")


@admin.register(Payment)
class PaymentAdmin(AuditAdmin):
    list_display = ("order", "amount", "method", "type", "created_at")
    list_filter = ("method", "type")
    search_fields = ("order__order_id",)


@admin.register(Refund)
class RefundAdmin(AuditAdmin):
    list_display = ("order", "amount", "method", "created_at")
    search_fields = ("order__order_id",)


@admin.register(ProviderAssignment)
class ProviderAssignmentAdmin(AuditAdmin):
    list_display = ("order", "provider", "scheduled_date", "time_slot", "status_tag", "amount", "is_paid")
    list_filter = ("status", "is_paid", "provider")
    search_fields = ("order__order_id", "provider__name")


@admin.register(Prescription)
class PrescriptionAdmin(AuditAdmin):
    list_display = ("name", "contact_no", "status_tag", "created_at")
    list_filter = ("status",)
    search_fields = ("name", "contact_no")


@admin.register(Rating)
class RatingAdmin(AuditAdmin):
    list_display = ("order", "rating", "is_visible", "created_at")
    list_filter = ("rating", "is_visible")
