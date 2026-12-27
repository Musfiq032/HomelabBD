from django.contrib import admin

from core.admin_mixins import AuditAdmin

from .models import CommissionReceived, Expense, ExpenseCategory, LabBill


@admin.register(ExpenseCategory)
class ExpenseCategoryAdmin(AuditAdmin):
    list_display = ("name", "status_tag")


@admin.register(Expense)
class ExpenseAdmin(AuditAdmin):
    list_display = ("expense_date", "category", "amount", "description")
    list_filter = ("category",)
    date_hierarchy = "expense_date"
    search_fields = ("description",)


@admin.register(LabBill)
class LabBillAdmin(AuditAdmin):
    list_display = ("order", "lab", "amount", "created_at")
    list_filter = ("lab",)
    search_fields = ("order__order_id",)


@admin.register(CommissionReceived)
class CommissionReceivedAdmin(AuditAdmin):
    list_display = ("order", "lab", "amount", "created_at")
    list_filter = ("lab",)
    search_fields = ("order__order_id",)
