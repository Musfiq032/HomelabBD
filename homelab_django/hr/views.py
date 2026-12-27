"""HR পেজ (/staff/hr/): কর্মচারী, মাসিক বেতন, বোনাস।

কর্মচারী, বিভাগ, পদবি আর বোনাসের ধরন যোগ বা বদলানো হয় অফিস প্যানেল (/office/) থেকে।
এখানে প্রতিদিনের কাজ: বেতন দেওয়া, বকেয়া মেটানো, বোনাস দেওয়া, বেতন বাড়ানো/কমানো।
"""
from django.contrib import messages
from django.db.models import Q, Sum
from django.shortcuts import get_object_or_404, redirect, render

from accounts.permissions import HR_ROLES
from core.http import clean_id, get_by_id
from core.models import Status
from orders.workflow import WorkflowError
from staff.decorators import roles_required

from .forms import MONTH_NAMES, BonusPickForm, MonthForm, PayRowForm, SalaryChangeForm
from .models import Bonus, Department, Employee, Salary
from .services import (bonus_amount, change_salary, create_salary, give_bonus, pay_salary_due,
                       unpaid_bonus_employees, unpaid_employees)


@roles_required(HR_ROLES)
def employees(request):
    qs = Employee.objects.select_related("department", "designation")
    q = request.GET.get("q", "").strip()
    status = request.GET.get("status", Status.ACTIVE)
    dept = str(clean_id(request.GET.get("department")) or "")
    if q:
        qs = qs.filter(Q(name__icontains=q) | Q(employee_id__icontains=q) | Q(contact_no__icontains=q))
    if status in (Status.ACTIVE, Status.INACTIVE):
        qs = qs.filter(status=status)
    if dept:
        qs = qs.filter(department_id=dept)
    return render(request, "hr/employees.html", {
        "items": qs, "q": q, "status": status, "department": dept, "departments": Department.objects.all(),
        "total_salary": qs.aggregate(t=Sum("salary"))["t"] or 0,
    })


@roles_required(HR_ROLES)
def employee_detail(request, pk):
    emp = get_object_or_404(Employee.objects.select_related("department", "designation", "user"), pk=pk)
    form = SalaryChangeForm(request.POST or None, initial={"new_salary": emp.salary})
    if request.method == "POST" and form.is_valid():
        try:
            change = change_salary(emp, request.user, form.cleaned_data["new_salary"], form.cleaned_data["reason"])
            messages.success(request, f"বেতন {change.get_kind_display()}: ৳{change.previous_salary:.0f} থেকে "
                                      f"৳{change.new_salary:.0f}")
            return redirect("hr:employee_detail", pk=emp.pk)
        except WorkflowError as e:
            form.add_error(None, str(e))
    return render(request, "hr/employee_detail.html", {
        "emp": emp, "form": form,
        "changes": emp.salary_changes.select_related("created_by").order_by("-created_at"),
        "salaries": emp.salaries.prefetch_related("payments")[:24],
        "bonuses": emp.bonuses.select_related("bonus_type").order_by("-created_at"),
        "month_names": MONTH_NAMES,
    })


@roles_required(HR_ROLES)
def salaries(request):
    """পুরনো salary-disbursement: বাকি, বকেয়া, পরিশোধিত তিনটি ট্যাব।"""
    month_form = MonthForm(request.GET)
    month, year = month_form.value()
    tab = request.GET.get("tab", "unpaid")

    if request.method == "POST":
        row = PayRowForm(request.POST)
        if row.is_valid():
            d = row.cleaned_data
            try:
                if request.POST.get("action") == "due":
                    sal = get_by_id(Salary, request.POST.get("salary"))
                    pay_salary_due(sal, request.user, d["amount"], d["method"], d["note"])
                    messages.success(request, f"{sal.employee.name}: বকেয়া ৳{d['amount']:.0f} দেওয়া হলো।")
                else:
                    emp = get_by_id(Employee, request.POST.get("employee"))
                    sal = create_salary(emp, request.user, month, year, d["deduction"], d["amount"], d["method"],
                                        d["note"])
                    messages.success(request, f"{emp.name}: {MONTH_NAMES[month]} {year}-এর বেতন তৈরি হলো"
                                              + (f", বকেয়া ৳{sal.due:.0f}।" if sal.due else "।"))
            except WorkflowError as e:
                messages.error(request, str(e))
        else:
            messages.error(request, "টাকার পরিমাণ ঠিক নেই।")
        return redirect(request.get_full_path())

    if tab == "due":
        items = Salary.objects.filter(due__gt=0).select_related("employee")
    elif tab == "paid":
        items = Salary.objects.filter(month=month, year=year).select_related("employee").prefetch_related("payments")
    else:
        items = unpaid_employees(month, year)
    return render(request, "hr/salaries.html", {
        "tab": tab, "month_form": month_form, "month": month, "year": year, "month_name": MONTH_NAMES[month],
        "items": items, "row": PayRowForm(),
        "due_total": Salary.objects.filter(due__gt=0).aggregate(t=Sum("due"))["t"] or 0,
    })


@roles_required(HR_ROLES)
def bonuses(request):
    pick = BonusPickForm(request.GET or None)
    bonus_type = pick.cleaned_data.get("bonus") if pick.is_valid() else None
    tab = request.GET.get("tab", "unpaid")
    if request.method == "POST" and bonus_type:
        row = PayRowForm(request.POST)
        emp = get_by_id(Employee, request.POST.get("employee"))
        if row.is_valid():
            d = row.cleaned_data
            try:
                give_bonus(emp, bonus_type, request.user, d["amount"], d["method"], d["note"])
                messages.success(request, f"{emp.name}: {bonus_type.name} ৳{d['amount']:.0f} দেওয়া হলো।")
            except WorkflowError as e:
                messages.error(request, str(e))
        return redirect(request.get_full_path())
    items = []
    if bonus_type and tab == "paid":
        items = Bonus.objects.filter(bonus_type=bonus_type).select_related("employee", "created_by")
    elif bonus_type:
        items = list(unpaid_bonus_employees(bonus_type))
        for e in items:
            e.suggested = bonus_amount(bonus_type, e)
    return render(request, "hr/bonuses.html", {
        "pick": pick, "bonus_type": bonus_type, "tab": tab, "items": items, "row": PayRowForm()})
