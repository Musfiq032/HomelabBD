"""হিসাব ও রিপোর্ট (পুরনো "Reports & Printing" মেনুর পেজগুলো)।

প্রতিটি রিপোর্ট একটি ফাংশন: (শুরুর তারিখ, শেষের তারিখ, GET প্যারামিটার) নেয়, আর একটি Table দেয়।
একই Table থেকে ওয়েব পেজ, প্রিন্ট আর CSV তিনটিই তৈরি হয় (finance/views.py)।
নতুন রিপোর্ট লাগলে এখানে একটি ফাংশন লিখে নিচের REPORTS তালিকায় যোগ করুন।
"""
from decimal import Decimal

from django.db.models import Count, Sum
from django.urls import reverse

from core.dates import in_days
from orders.models import Order, OrderItem, OrderStatus, Payment, ProviderAssignment, Refund
from reports.models import Report

from .models import CommissionReceived, Expense, LabBill

ZERO = Decimal("0")
MONEY, INT, TEXT = "money", "int", "text"


class Table:
    def __init__(self, columns, rows=None, totals=None, summary=None, note="", form=None):
        self.columns = columns      # [(শিরোনাম, ধরন)]
        self.rows = rows or []      # প্রতিটি সারি একটি লিস্ট; লিংক হলে (লেখা, url)
        self.totals = totals        # শেষের যোগফলের সারি, না থাকলে None
        self.summary = summary or []  # উপরের ছোট কার্ড: [(শিরোনাম, মান, ধরন)]
        self.note = note
        self.form = form            # রিপোর্টের নিজস্ব বাড়তি ফিল্টার (যেমন টেস্ট বাছাই)


def _sum(qs, field):
    return qs.aggregate(t=Sum(field))["t"] or ZERO


def _order_link(order_id):
    return ("#" + order_id, reverse("staff:order_detail", args=[order_id]))


def _local(dt):
    from django.utils import timezone
    return timezone.localtime(dt).strftime("%d-%m-%Y %I:%M %p") if dt else ""


# ------------------------------------------------------------------ আয়-ব্যয় বিবরণী
def income_statement(start, end, params=None):
    """আয়-ব্যয় বিবরণী। ক্যাশ ভিত্তিক: এই সময়ে যত টাকা এলো আর গেল।

    আয় = গ্রাহকের কাছ থেকে জমা + ল্যাব থেকে পাওয়া কমিশন
    সরাসরি খরচ = রিফান্ড + ল্যাব বিল + সংগ্রহকারীর পারিশ্রমিক (পরিশোধিত)
    অন্যান্য খরচ = কর্মচারীর বেতন ও বোনাস (HR পেজ থেকে) + খরচের খাত অনুযায়ী (অফিস, ভাড়া ইত্যাদি)
    """
    payments = Payment.objects.filter(**in_days("created_at", start, end))
    paid_orders = Order.objects.filter(pk__in=payments.values("order_id"))
    received = _sum(payments, "amount")
    commission = _sum(CommissionReceived.objects.filter(**in_days("created_at", start, end)), "amount")
    refunds = _sum(Refund.objects.filter(**in_days("created_at", start, end)), "amount")
    lab_bills = _sum(LabBill.objects.filter(**in_days("created_at", start, end)), "amount")
    provider = _sum(ProviderAssignment.objects.filter(is_paid=True, **in_days("paid_at", start, end)), "amount")
    expenses = list(Expense.objects.filter(expense_date__range=(start, end)).values("category__name")
                    .annotate(t=Sum("amount")).order_by("-t"))
    from hr.models import Bonus, SalaryPayment
    salaries = _sum(SalaryPayment.objects.filter(**in_days("created_at", start, end)), "amount")
    bonuses = _sum(Bonus.objects.filter(is_paid=True, **in_days("created_at", start, end)), "amount")
    other = sum((e["t"] for e in expenses), ZERO) + salaries + bonuses
    revenue = received + commission
    direct = refunds + lab_bills + provider
    return {
        "orders": {
            "subtotal": _sum(paid_orders, "subtotal"), "discount": _sum(paid_orders, "discount_amount"),
            "due": _sum(paid_orders, "due"), "count": paid_orders.count(),
        },
        "received": received, "commission": commission, "revenue": revenue,
        "refunds": refunds, "lab_bills": lab_bills, "provider": provider, "direct": direct,
        "gross": revenue - direct,
        "expenses": expenses, "salaries": salaries, "bonuses": bonuses, "other": other,
        "net": revenue - direct - other,
        "net_abs": abs(revenue - direct - other),
    }


# ------------------------------------------------------------------ অর্ডার
def _order_rows(orders):
    rows = []
    for o in orders:
        rows.append([_order_link(o.order_id), _local(o.created_at), o.patient_name, o.contact_no, o.lab.name,
                     o.get_status_display(), o.subtotal, o.discount_amount, o.total, o.received_amount, o.due])
    return rows


ORDER_COLS = [("অর্ডার", TEXT), ("তারিখ", TEXT), ("রোগী", TEXT), ("মোবাইল", TEXT), ("ল্যাব", TEXT),
              ("অবস্থা", TEXT), ("টেস্টের দাম", MONEY), ("ছাড়", MONEY), ("মোট", MONEY), ("জমা", MONEY),
              ("বকেয়া", MONEY)]


def _order_totals(orders):
    live = orders.exclude(status=OrderStatus.CANCELED)
    return ["মোট (বাতিল ছাড়া)", "", "", "", "", f"{live.count()}টি", _sum(live, "subtotal"),
            _sum(live, "discount_amount"), _sum(live, "total"), _sum(live, "received_amount"), _sum(live, "due")]


def orders_report(start, end, params=None):
    orders = Order.objects.filter(**in_days("created_at", start, end)).select_related("lab").order_by("created_at")
    canceled = orders.filter(status=OrderStatus.CANCELED).count()
    return Table(ORDER_COLS, _order_rows(orders), _order_totals(orders), summary=[
        ("মোট অর্ডার", orders.count(), INT), ("বাতিল", canceled, INT),
        ("অনলাইন", orders.filter(source=Order.Source.ONLINE).count(), INT),
        ("ফোনে", orders.filter(source=Order.Source.ON_CALL).count(), INT),
    ])


def referral_report(start, end, params=None):
    orders = Order.objects.filter(**in_days("created_at", start, end)).exclude(status=OrderStatus.CANCELED)
    groups = (orders.values("referred_by").annotate(n=Count("id"), total=Sum("total"), received=Sum("received_amount"),
                                                    due=Sum("due")).order_by("-n"))
    rows = [[g["referred_by"] or "(রেফার নেই)", g["n"], g["total"], g["received"], g["due"]] for g in groups]
    return Table([("রেফার করেছেন", TEXT), ("অর্ডার", INT), ("মোট", MONEY), ("জমা", MONEY), ("বকেয়া", MONEY)], rows,
                 ["মোট", orders.count(), _sum(orders, "total"), _sum(orders, "received_amount"), _sum(orders, "due")])


def payments_report(start, end, params=None):
    payments = (Payment.objects.filter(**in_days("created_at", start, end))
                .select_related("order", "created_by").order_by("created_at"))
    rows = [[_local(p.created_at), _order_link(p.order.order_id), p.order.patient_name, p.get_type_display(),
             p.get_method_display(), p.note, p.created_by.name if p.created_by else "", p.discount_amount, p.amount]
            for p in payments]
    by_method = payments.values("method").annotate(t=Sum("amount")).order_by("-t")
    labels = dict(Payment._meta.get_field("method").choices)
    return Table([("সময়", TEXT), ("অর্ডার", TEXT), ("রোগী", TEXT), ("ধরন", TEXT), ("মাধ্যম", TEXT),
                  ("নোট", TEXT), ("কে নিলেন", TEXT), ("ছাড়", MONEY), ("টাকা", MONEY)], rows,
                 ["মোট", "", "", "", "", "", "", _sum(payments, "discount_amount"), _sum(payments, "amount")],
                 summary=[(labels.get(m["method"], m["method"]), m["t"], MONEY) for m in by_method])


def refunds_report(start, end, params=None):
    refunds = (Refund.objects.filter(**in_days("created_at", start, end))
               .select_related("order", "created_by").order_by("created_at"))
    rows = [[_local(r.created_at), _order_link(r.order.order_id), r.order.patient_name, r.get_method_display(),
             r.note, r.created_by.name if r.created_by else "", r.amount] for r in refunds]
    return Table([("সময়", TEXT), ("অর্ডার", TEXT), ("রোগী", TEXT), ("মাধ্যম", TEXT), ("কারণ", TEXT),
                  ("কে দিলেন", TEXT), ("টাকা", MONEY)], rows,
                 ["মোট", "", "", "", "", "", _sum(refunds, "amount")])


# ------------------------------------------------------------------ টেস্টভিত্তিক
def _items(start, end):
    return (OrderItem.objects.filter(**in_days("order__created_at", start, end))
            .exclude(status=OrderStatus.CANCELED).exclude(order__status=OrderStatus.CANCELED))


def _grouped(start, end, key, label):
    items = _items(start, end)
    groups = items.values(key).annotate(n=Count("id"), price=Sum("price"), b2b=Sum("b2b_price")).order_by("-n")
    rows = [[g[key] or "(নেই)", g["n"], g["price"], g["b2b"], (g["price"] or ZERO) - (g["b2b"] or ZERO)]
            for g in groups]
    price, b2b = _sum(items, "price"), _sum(items, "b2b_price")
    return Table([(label, TEXT), ("সংখ্যা", INT), ("বিক্রি (B2C)", MONEY), ("ল্যাবের দাম (B2B)", MONEY),
                  ("মার্জিন", MONEY)], rows, ["মোট", items.count(), price, b2b, price - b2b],
                 note="বাতিল অর্ডার ও বাতিল টেস্ট বাদে। অর্ডারের তারিখ অনুযায়ী। মার্জিন = বিক্রি - ল্যাবের দাম (ছাড়ের আগে)।")


def service_summary(start, end, params=None):
    return _grouped(start, end, "service__name", "টেস্ট")


def division_summary(start, end, params=None):
    return _grouped(start, end, "service__division__name", "বিভাগ")


def group_summary(start, end, params=None):
    return _grouped(start, end, "service__group__name", "গ্রুপ")


def service_orders(start, end, params=None):
    from .forms import ServicePickForm
    form = ServicePickForm(params or None)
    service = form.cleaned_data.get("service") if form.is_valid() else None
    if not service:
        return Table([("অর্ডার", TEXT)], [], note="উপরে একটি টেস্ট বেছে নিন।", form=form)
    items = _items(start, end).filter(service=service).select_related("order", "order__lab").order_by(
        "order__created_at")
    rows = [[_order_link(i.order.order_id), _local(i.order.created_at), i.order.patient_name, i.order.lab.name,
             i.get_report_status_display(), i.price, i.b2b_price] for i in items]
    return Table([("অর্ডার", TEXT), ("তারিখ", TEXT), ("রোগী", TEXT), ("ল্যাব", TEXT), ("রিপোর্ট", TEXT),
                  ("দাম", MONEY), ("B2B", MONEY)], rows,
                 ["মোট", f"{len(rows)}টি", "", "", "", _sum(items, "price"), _sum(items, "b2b_price")], form=form)


def diagnostic_reports(start, end, params=None):
    reports = (Report.objects.filter(**in_days("created_at", start, end))
               .select_related("order", "created_by").prefetch_related("services").order_by("created_at"))
    rows = [[_local(r.created_at), _order_link(r.order.order_id), r.order.patient_name,
             ", ".join(s.name for s in r.services.all()), r.created_by.name if r.created_by else "",
             r.order.get_report_dispatch_status_display()] for r in reports]
    return Table([("আপলোড", TEXT), ("অর্ডার", TEXT), ("রোগী", TEXT), ("টেস্ট", TEXT), ("কে দিলেন", TEXT),
                  ("পাঠানো", TEXT)], rows, summary=[("রিপোর্ট আপলোড", len(rows), INT)])


# ------------------------------------------------------------------ খরচ, ল্যাব বিল, কমিশন
def expense_report(start, end, params=None):
    expenses = Expense.objects.filter(expense_date__range=(start, end)).select_related("category", "created_by")
    by_cat = expenses.values("category__name").annotate(t=Sum("amount")).order_by("-t")
    rows = [[e.expense_date.strftime("%d-%m-%Y"), e.category.name, e.description,
             e.created_by.name if e.created_by else "", e.amount] for e in expenses.order_by("expense_date")]
    return Table([("তারিখ", TEXT), ("খাত", TEXT), ("বিবরণ", TEXT), ("কে লিখলেন", TEXT), ("টাকা", MONEY)], rows,
                 ["মোট", "", "", "", _sum(expenses, "amount")],
                 summary=[(c["category__name"], c["t"], MONEY) for c in by_cat])


def _lab_money(qs, verb):
    qs = qs.select_related("order", "lab", "created_by").order_by("created_at")
    rows = [[_local(b.created_at), _order_link(b.order.order_id), b.lab.name, b.note,
             b.created_by.name if b.created_by else "", b.amount] for b in qs]
    by_lab = qs.values("lab__name").annotate(t=Sum("amount")).order_by("-t")
    return Table([("সময়", TEXT), ("অর্ডার", TEXT), ("ল্যাব", TEXT), ("নোট", TEXT), (verb, TEXT), ("টাকা", MONEY)],
                 rows, ["মোট", f"{len(rows)}টি", "", "", "", _sum(qs, "amount")],
                 summary=[(b["lab__name"], b["t"], MONEY) for b in by_lab])


def lab_bill_report(start, end, params=None):
    return _lab_money(LabBill.objects.filter(**in_days("created_at", start, end)), "কে দিলেন")


def commission_report(start, end, params=None):
    return _lab_money(CommissionReceived.objects.filter(**in_days("created_at", start, end)), "কে নিলেন")


# ------------------------------------------------------------------ সংগ্রহকারী
def provider_assignments(start, end, params=None):
    qs = (ProviderAssignment.objects.filter(scheduled_date__range=(start, end))
          .select_related("order", "provider").order_by("scheduled_date", "time_slot"))
    rows = [[a.scheduled_date.strftime("%d-%m-%Y"), a.get_time_slot_display(), a.provider.name,
             _order_link(a.order.order_id), a.order.patient_name, a.get_status_display(),
             "হ্যাঁ" if a.is_paid else "না", a.amount] for a in qs]
    by_p = (qs.exclude(status=ProviderAssignment.Status.CANCELED).values("provider__name")
            .annotate(n=Count("id")).order_by("-n"))
    return Table([("তারিখ", TEXT), ("সময়", TEXT), ("সংগ্রহকারী", TEXT), ("অর্ডার", TEXT), ("রোগী", TEXT),
                  ("অবস্থা", TEXT), ("পরিশোধিত", TEXT), ("পারিশ্রমিক", MONEY)], rows,
                 ["মোট", "", "", f"{len(rows)}টি", "", "", "",
                  _sum(qs.exclude(status=ProviderAssignment.Status.CANCELED), "amount")],
                 summary=[(p["provider__name"], f"{p['n']}টি কাজ", TEXT) for p in by_p])


def provider_payments(start, end, params=None):
    qs = (ProviderAssignment.objects.filter(is_paid=True, **in_days("paid_at", start, end))
          .select_related("order", "provider", "paid_by").order_by("paid_at"))
    rows = [[_local(a.paid_at), a.provider.name, _order_link(a.order.order_id), a.scheduled_date.strftime("%d-%m-%Y"),
             a.paid_by.name if a.paid_by else "", a.amount] for a in qs]
    by_p = qs.values("provider__name").annotate(t=Sum("amount")).order_by("-t")
    return Table([("পরিশোধের সময়", TEXT), ("সংগ্রহকারী", TEXT), ("অর্ডার", TEXT), ("কাজের তারিখ", TEXT),
                  ("কে দিলেন", TEXT), ("টাকা", MONEY)], rows, ["মোট", "", f"{len(rows)}টি", "", "", _sum(qs, "amount")],
                 summary=[(p["provider__name"], p["t"], MONEY) for p in by_p])


# ------------------------------------------------------------------ HR (পুরনো hr/reports-&-printing)
def _month_label(m, y):
    from hr.forms import MONTH_NAMES
    return f"{MONTH_NAMES.get(m, m)} {y}"


def _months_in(start, end):
    """start-end-এর মধ্যে পড়া (মাস, বছর) জোড়াগুলোর শর্ত।"""
    from django.db.models import Q as _Q
    q = _Q(pk__in=[])
    y, m = start.year, start.month
    while (y, m) <= (end.year, end.month):
        q |= _Q(year=y, month=m)
        y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    return q


def salary_sheet(start, end, params=None):
    """যেসব মাসের বেতন শিট এই সময়ের মধ্যে পড়ে (পুরনো salary-entry-wise)।"""
    from hr.models import Salary
    qs = Salary.objects.filter(_months_in(start, end)).select_related("employee", "employee__designation").order_by(
        "year", "month", "employee__employee_id")
    rows = [[_month_label(s.month, s.year), s.employee.employee_id, s.employee.name, s.employee.designation.name,
             s.salary, s.deduction, s.net_salary, s.paid, s.due] for s in qs]
    return Table([("মাস", TEXT), ("আইডি", TEXT), ("নাম", TEXT), ("পদবি", TEXT), ("বেতন", MONEY), ("কর্তন", MONEY),
                  ("নিট", MONEY), ("পরিশোধিত", MONEY), ("বকেয়া", MONEY)], rows,
                 ["মোট", "", f"{len(rows)}জন", "", _sum(qs, "salary"), _sum(qs, "deduction"), _sum(qs, "net_salary"),
                  _sum(qs, "paid"), _sum(qs, "due")])


def salary_summary(start, end, params=None):
    """মাস অনুযায়ী মোট বেতন (পুরনো salary-summary)।"""
    from hr.models import Salary
    groups = (Salary.objects.filter(_months_in(start, end)).values("year", "month")
              .annotate(n=Count("id"), net=Sum("net_salary"), paid=Sum("paid"), due=Sum("due")).order_by("year", "month"))
    rows = [[_month_label(g["month"], g["year"]), g["n"], g["net"], g["paid"], g["due"]] for g in groups]
    tot = lambda k: sum((g[k] or ZERO for g in groups), ZERO)  # noqa: E731
    return Table([("মাস", TEXT), ("কর্মচারী", INT), ("নিট বেতন", MONEY), ("পরিশোধিত", MONEY), ("বকেয়া", MONEY)],
                 rows, ["মোট", sum(g["n"] for g in groups), tot("net"), tot("paid"), tot("due")])


def salary_payments(start, end, params=None):
    """এই সময়ে আসলে কত বেতন দেওয়া হলো (পুরনো salary-payment-wise)।"""
    from hr.models import SalaryPayment
    qs = (SalaryPayment.objects.filter(**in_days("created_at", start, end))
          .select_related("salary", "salary__employee", "created_by").order_by("created_at"))
    rows = [[_local(p.created_at), p.salary.employee.name, _month_label(p.salary.month, p.salary.year),
             p.get_type_display(), p.get_method_display(), p.created_by.name if p.created_by else "", p.amount]
            for p in qs]
    return Table([("সময়", TEXT), ("কর্মচারী", TEXT), ("কোন মাসের", TEXT), ("ধরন", TEXT), ("মাধ্যম", TEXT),
                  ("কে দিলেন", TEXT), ("টাকা", MONEY)], rows, ["মোট", "", "", "", "", "", _sum(qs, "amount")])


def bonus_report(start, end, params=None):
    from hr.models import Bonus
    qs = (Bonus.objects.filter(is_paid=True, **in_days("created_at", start, end))
          .select_related("employee", "bonus_type", "created_by").order_by("created_at"))
    rows = [[_local(b.created_at), b.employee.name, b.bonus_type.name, b.get_method_display(),
             b.created_by.name if b.created_by else "", b.amount] for b in qs]
    by_type = qs.values("bonus_type__name").annotate(t=Sum("amount")).order_by("-t")
    return Table([("সময়", TEXT), ("কর্মচারী", TEXT), ("বোনাস", TEXT), ("মাধ্যম", TEXT), ("কে দিলেন", TEXT),
                  ("টাকা", MONEY)], rows, ["মোট", "", "", "", "", _sum(qs, "amount")],
                 summary=[(b["bonus_type__name"], b["t"], MONEY) for b in by_type])


# ------------------------------------------------------------------ তালিকা
# (slug, শিরোনাম, ফাংশন, কোন রোল দেখতে পারে: "finance" বা "orders")
REPORTS = [
    ("income-statement", "আয়-ব্যয় বিবরণী", income_statement, "finance"),
    ("orders", "অর্ডার রিপোর্ট", orders_report, "orders"),
    ("referral", "অর্ডার (রেফারেল অনুযায়ী)", referral_report, "orders"),
    ("payments", "পেমেন্ট (জমা) রিপোর্ট", payments_report, "orders"),
    ("refunds", "রিফান্ড রিপোর্ট", refunds_report, "orders"),
    ("service-summary", "টেস্টভিত্তিক সারাংশ", service_summary, "orders"),
    ("service-orders", "নির্দিষ্ট টেস্টের অর্ডার", service_orders, "orders"),
    ("division-summary", "বিভাগভিত্তিক সারাংশ", division_summary, "orders"),
    ("group-summary", "গ্রুপভিত্তিক সারাংশ", group_summary, "orders"),
    ("diagnostic-reports", "আপলোড করা রিপোর্ট", diagnostic_reports, "orders"),
    ("expenses", "খরচ", expense_report, "finance"),
    ("lab-bills", "ল্যাব বিল (পরিশোধিত)", lab_bill_report, "finance"),
    ("commissions", "প্রাপ্ত কমিশন", commission_report, "finance"),
    ("provider-assignments", "সংগ্রহকারীর কাজ", provider_assignments, "orders"),
    ("provider-payments", "সংগ্রহকারীর পারিশ্রমিক (পরিশোধিত)", provider_payments, "finance"),
    ("salary-sheet", "বেতন শিট (মাস অনুযায়ী)", salary_sheet, "hr"),
    ("salary-summary", "বেতনের মাসিক সারাংশ", salary_summary, "hr"),
    ("salary-payments", "বেতন প্রদান", salary_payments, "hr"),
    ("bonuses", "বোনাস প্রদান", bonus_report, "hr"),
]
REPORT_MAP = {slug: (title, fn, access) for slug, title, fn, access in REPORTS}

