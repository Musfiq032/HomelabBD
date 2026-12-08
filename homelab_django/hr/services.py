"""বেতন ও বোনাসের নিয়ম (পুরনো salary, salary-increment/decrement, bonus মডিউল)।"""
from decimal import Decimal

from django.db import transaction
from django.db.models import Sum

from core.models import Status
from orders.workflow import WorkflowError

from .models import Bonus, BonusType, Employee, Salary, SalaryChange, SalaryPayment

ZERO = Decimal("0")


def _money(value):
    return Decimal(value or 0)


@transaction.atomic
def change_salary(employee, user, new_salary, reason=""):
    """বেতন বাড়ানো বা কমানো। আগের বেতন ইতিহাসে থাকে।"""
    new_salary = _money(new_salary)
    if new_salary == employee.salary:
        raise WorkflowError("নতুন বেতন আগের বেতনের সমান।")
    kind = SalaryChange.Kind.INCREMENT if new_salary > employee.salary else SalaryChange.Kind.DECREMENT
    change = SalaryChange.objects.create(employee=employee, kind=kind, previous_salary=employee.salary,
                                         new_salary=new_salary, reason=reason, created_by=user, updated_by=user)
    employee.salary = new_salary
    employee.updated_by = user
    employee.save(update_fields=["salary", "updated_by", "updated_at"])
    return change


def unpaid_employees(month, year):
    """এই মাসের বেতন শিট এখনো তৈরি হয়নি এমন সক্রিয় কর্মচারী।"""
    done = Salary.objects.filter(month=month, year=year).values("employee_id")
    return Employee.objects.filter(status=Status.ACTIVE).exclude(pk__in=done).select_related(
        "department", "designation")


def _recalc(salary):
    salary.paid = salary.payments.aggregate(t=Sum("amount"))["t"] or ZERO
    salary.due = max(salary.net_salary - salary.paid, ZERO)
    salary.save(update_fields=["paid", "due", "updated_at"])


@transaction.atomic
def create_salary(employee, user, month, year, deduction=0, paid=0, method="cash", note=""):
    """মাসের বেতন শিট তৈরি, সাথে চাইলে প্রথম পরিশোধ।"""
    deduction, paid = _money(deduction), _money(paid)
    if Salary.objects.filter(employee=employee, month=month, year=year).exists():
        raise WorkflowError(f"{employee.name}-এর {month}/{year} মাসের বেতন আগেই তৈরি হয়েছে।")
    if deduction > employee.salary:
        raise WorkflowError("কর্তন বেতনের চেয়ে বেশি হতে পারে না।")
    net = employee.salary - deduction
    if paid > net:
        raise WorkflowError(f"নিট বেতন ৳{net:.0f}, এর বেশি দেওয়া যাবে না।")
    salary = Salary.objects.create(employee=employee, month=month, year=year, salary=employee.salary,
                                   deduction=deduction, net_salary=net, due=net, note=note,
                                   created_by=user, updated_by=user)
    if paid:
        SalaryPayment.objects.create(salary=salary, amount=paid, method=method, type=SalaryPayment.Type.NEW,
                                     note=note, created_by=user, updated_by=user)
    _recalc(salary)
    return salary


@transaction.atomic
def pay_salary_due(salary, user, amount, method="cash", note=""):
    amount = _money(amount)
    salary = Salary.objects.select_for_update().get(pk=salary.pk)
    if amount <= 0:
        raise WorkflowError("টাকার পরিমাণ দিন।")
    if amount > salary.due:
        raise WorkflowError(f"বকেয়া ৳{salary.due:.0f}, এর বেশি দেওয়া যাবে না।")
    p = SalaryPayment.objects.create(salary=salary, amount=amount, method=method, type=SalaryPayment.Type.DUE,
                                     note=note, created_by=user, updated_by=user)
    _recalc(salary)
    return p


def bonus_amount(bonus_type, employee):
    """বোনাসের ধরন অনুযায়ী প্রস্তাবিত টাকা (শতাংশ হলে মূল বেতনের ওপর, পুরনো সাইটের মতো)।"""
    if bonus_type.kind == BonusType.Kind.PERCENTAGE:
        return (_money(employee.base_salary) * _money(bonus_type.amount) / 100).quantize(Decimal("1"))
    if bonus_type.kind == BonusType.Kind.FIXED:
        return _money(bonus_type.amount)
    return ZERO


def unpaid_bonus_employees(bonus_type):
    done = Bonus.objects.filter(bonus_type=bonus_type).values("employee_id")
    return Employee.objects.filter(status=Status.ACTIVE).exclude(pk__in=done).select_related("designation")


@transaction.atomic
def give_bonus(employee, bonus_type, user, amount, method="cash", note=""):
    amount = _money(amount)
    if amount <= 0:
        raise WorkflowError("টাকার পরিমাণ দিন।")
    if Bonus.objects.filter(employee=employee, bonus_type=bonus_type).exists():
        raise WorkflowError(f"{employee.name} এই বোনাস আগেই পেয়েছেন।")
    return Bonus.objects.create(employee=employee, bonus_type=bonus_type, amount=amount, method=method,
                                is_paid=True, note=note, created_by=user, updated_by=user)
