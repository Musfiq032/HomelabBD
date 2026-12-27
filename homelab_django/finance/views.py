"""হিসাবের পেজ (/staff/finance/)।

- ল্যাব বিল ও কমিশন: কোন অর্ডারের বিল বাকি, এক ক্লিকে পরিশোধ (পুরনো unpaid/paid-hospital-bill, commission)।
- খরচ: দৈনিক খরচ লেখা।
- রিপোর্ট: finance/reports.py-র সব রিপোর্ট, প্রিন্ট ও CSV (Excel-এ খোলে)।
"""
import csv
from decimal import Decimal

from django.contrib import messages
from django.core.exceptions import PermissionDenied
from django.core.paginator import Paginator
from django.db.models import Q, Sum
from django.http import Http404, HttpResponse
from django.shortcuts import redirect, render
from django.utils import timezone

from accounts.permissions import FINANCE_ROLES, HR_ROLES, ORDER_REPORT_ROLES, has_role
from core.http import get_by_id
from orders.workflow import WorkflowError
from staff.decorators import roles_required

from .forms import AmountForm, DateRangeForm, ExpenseForm, LabFilterForm
from .models import CommissionReceived, Expense, LabBill
from .reports import REPORT_MAP, REPORTS, income_statement
from .services import (lab_cost, pay_lab_bill, record_commission, undo_commission, undo_lab_bill,
                       unpaid_commission_orders, unpaid_lab_bill_orders)

ACCESS = {"finance": FINANCE_ROLES, "orders": ORDER_REPORT_ROLES, "hr": HR_ROLES}


def _filter_orders(orders, form):
    if form.is_valid():
        d = form.cleaned_data
        if d["q"]:
            orders = orders.filter(Q(order_id__icontains=d["q"]) | Q(patient_name__icontains=d["q"])
                                   | Q(contact_no__icontains=d["q"]))
        if d["lab"]:
            orders = orders.filter(lab=d["lab"])
    return orders


def _bill_page(request, kind):
    """ল্যাব বিল ও কমিশনের পেজ একই রকম, শুধু মডেল ও নিয়ম আলাদা।"""
    lab_bill = kind == "lab_bill"
    tab = request.GET.get("tab", "unpaid")
    form = LabFilterForm(request.GET or None)

    if request.method == "POST":
        action = request.POST.get("action")
        if action == "undo":
            model = LabBill if lab_bill else CommissionReceived
            obj = get_by_id(model, request.POST.get("id"))
            (undo_lab_bill if lab_bill else undo_commission)(obj)
            messages.success(request, f"#{obj.order.order_id}: আবার বাকির তালিকায় ফেরত গেছে।")
        else:
            orders = unpaid_lab_bill_orders() if lab_bill else unpaid_commission_orders()
            order = get_by_id(orders, request.POST.get("order"))
            amount_form = AmountForm(request.POST)
            if amount_form.is_valid():
                d = amount_form.cleaned_data
                try:
                    (pay_lab_bill if lab_bill else record_commission)(order, request.user, d["amount"], d["note"])
                    messages.success(request, f"#{order.order_id}: ৳{d['amount']:.0f} লেখা হয়েছে।")
                except WorkflowError as e:
                    messages.error(request, str(e))
            else:
                messages.error(request, "টাকার পরিমাণ ঠিক নেই।")
        return redirect(request.get_full_path())

    if tab == "paid":
        qs = (LabBill if lab_bill else CommissionReceived).objects.select_related("order", "lab", "created_by")
        if form.is_valid() and form.cleaned_data["lab"]:
            qs = qs.filter(lab=form.cleaned_data["lab"])
        if form.is_valid() and form.cleaned_data["q"]:
            qs = qs.filter(order__order_id__icontains=form.cleaned_data["q"])
        page = Paginator(qs.order_by("-created_at"), 50).get_page(request.GET.get("page"))
        total = None
    else:
        qs = _filter_orders(unpaid_lab_bill_orders() if lab_bill else unpaid_commission_orders(), form)
        qs = qs.select_related("lab").prefetch_related("items").order_by("-created_at")
        page = Paginator(qs, 50).get_page(request.GET.get("page"))
        for o in page:
            o.lab_cost = lab_cost(o)
        total = sum((o.lab_cost for o in page), Decimal("0")) if lab_bill else None
    params = request.GET.copy()
    params.pop("page", None)
    return render(request, "finance/bills.html", {
        "kind": kind, "lab_bill": lab_bill, "tab": tab, "form": form, "page_obj": page, "page_total": total,
        "title": "ল্যাব বিল" if lab_bill else "ল্যাবের কমিশন",
        "querystring": (params.urlencode() + "&") if params else "",
    })


@roles_required(FINANCE_ROLES)
def lab_bills(request):
    return _bill_page(request, "lab_bill")


@roles_required(FINANCE_ROLES)
def commissions(request):
    return _bill_page(request, "commission")


@roles_required(FINANCE_ROLES)
def expenses(request):
    form = ExpenseForm(request.POST or None, initial={"expense_date": timezone.localdate()})
    if request.method == "POST":
        if request.POST.get("action") == "delete":
            e = get_by_id(Expense, request.POST.get("id"))
            e.delete()
            messages.success(request, "খরচটি মুছে ফেলা হয়েছে।")
            return redirect(request.get_full_path())
        if form.is_valid():
            form.instance.created_by = form.instance.updated_by = request.user
            form.save()
            messages.success(request, "খরচ যোগ হয়েছে।")
            return redirect(request.get_full_path())
    rng = DateRangeForm(request.GET or None)
    start, end = rng.dates()
    qs = Expense.objects.filter(expense_date__range=(start, end)).select_related("category", "created_by")
    return render(request, "finance/expenses.html", {
        "form": form, "range_form": rng, "items": qs[:300],
        "total": qs.aggregate(t=Sum("amount"))["t"] or 0,
        "by_category": qs.values("category__name").annotate(t=Sum("amount")).order_by("-t"),
    })


# ------------------------------------------------------------------ রিপোর্ট
@roles_required(ORDER_REPORT_ROLES)
def report_index(request):
    rng = DateRangeForm(request.GET or None)
    allowed = [(slug, title) for slug, title, _, access in REPORTS if has_role(request.user, ACCESS[access])]
    return render(request, "finance/report_index.html", {"reports": allowed, "range_form": rng})


@roles_required(ORDER_REPORT_ROLES)
def report_view(request, slug):
    if slug not in REPORT_MAP:
        raise Http404
    title, fn, access = REPORT_MAP[slug]
    if not has_role(request.user, ACCESS[access]):
        raise PermissionDenied
    rng = DateRangeForm(request.GET or None)
    start, end = rng.dates()
    ctx = {"title": title, "slug": slug, "range_form": rng, "start": start, "end": end,
           "printed_at": timezone.localtime(), "query": request.GET.urlencode()}
    if fn is income_statement:
        ctx["s"] = income_statement(start, end)
        return render(request, "finance/income_statement.html", ctx)
    table = fn(start, end, request.GET)
    if request.GET.get("format") == "csv":
        return _csv(table, f"homelab-{slug}-{start:%Y%m%d}-{end:%Y%m%d}.csv")
    ctx["table"] = table
    return render(request, "finance/report.html", ctx)


def _plain(cell):
    """= + - @ দিয়ে শুরু লেখা Excel ফর্মুলা ভেবে চালায় (যেমন কেউ রোগীর নামে =HYPERLINK(...) লিখলে), তাই আগে ' বসে।"""
    cell = cell[0] if isinstance(cell, tuple) else cell
    return "'" + cell if isinstance(cell, str) and cell.startswith(("=", "+", "-", "@", "\t", "\r")) else cell


def _csv(table, filename):
    resp = HttpResponse(content_type="text/csv; charset=utf-8")
    resp["Content-Disposition"] = f'attachment; filename="{filename}"'
    resp.write("﻿")  # Excel যেন বাংলা ঠিকভাবে দেখায়
    w = csv.writer(resp)
    w.writerow([c[0] for c in table.columns])
    for row in table.rows:
        w.writerow([_plain(c) for c in row])
    if table.totals:
        w.writerow([_plain(c) for c in table.totals])
    return resp


