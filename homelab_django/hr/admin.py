from django.contrib import admin

from core.admin_mixins import AuditAdmin

from .models import Bonus, BonusType, Department, Designation, Employee, Salary, SalaryChange, SalaryPayment


@admin.register(Department)
class DepartmentAdmin(AuditAdmin):
    list_display = ("name", "status_tag")


@admin.register(Designation)
class DesignationAdmin(AuditAdmin):
    list_display = ("name", "status_tag")


@admin.register(Employee)
class EmployeeAdmin(AuditAdmin):
    list_display = ("employee_id", "name", "department", "designation", "salary", "status_tag")
    list_filter = ("department", "designation", "status")
    search_fields = ("employee_id", "name", "contact_no")


@admin.register(SalaryChange)
class SalaryChangeAdmin(AuditAdmin):
    list_display = ("employee", "kind", "previous_salary", "new_salary", "created_at")
    list_filter = ("kind",)


class SalaryPaymentInline(admin.TabularInline):
    model = SalaryPayment
    extra = 0
    fields = ("amount", "method", "type", "note")


@admin.register(Salary)
class SalaryAdmin(AuditAdmin):
    list_display = ("employee", "month", "year", "net_salary", "paid", "due")
    list_filter = ("year", "month")
    search_fields = ("employee__name", "employee__employee_id")
    inlines = [SalaryPaymentInline]


@admin.register(BonusType)
class BonusTypeAdmin(AuditAdmin):
    list_display = ("name", "kind", "amount", "status_tag")


@admin.register(Bonus)
class BonusAdmin(AuditAdmin):
    list_display = ("employee", "bonus_type", "amount", "is_paid", "created_at")
    list_filter = ("bonus_type", "is_paid")
