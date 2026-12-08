from datetime import timedelta
from decimal import Decimal

from django.urls import reverse
from django.utils import timezone

from accounts.models import User
from finance.models import CommissionReceived, Expense, ExpenseCategory, LabBill
from finance.reports import REPORTS, income_statement
from finance.services import lab_cost, pay_lab_bill, undo_lab_bill
from orders.workflow import (WorkflowError, add_payment, add_refund, assign_provider, cancel_order,
                             complete_assignment, pay_provider)
from staff.tests.test_staff import StaffBase


class FinanceBase(StaffBase):
    @classmethod
    def setUpTestData(cls):
        super().setUpTestData()
        cls.cat = ExpenseCategory.objects.create(name="অফিস ভাড়া")
        cls.accountant = User.objects.create_user("01700000005", cls.password, name="Acc", is_staff=True,
                                                  role=User.Role.ACCOUNT_ADMIN)
        cls.hr = User.objects.create_user("01700000006", cls.password, name="HR", is_staff=True,
                                          role=User.Role.HR_ADMIN)
        cls.general = User.objects.create_user("01700000007", cls.password, name="Gen", is_staff=True,
                                               role=User.Role.GENERAL_USER)

    def login(self, user):
        self.client.login(username=user.phone, password=self.password)


class LabBillTests(FinanceBase):
    def test_pay_and_undo(self):
        o = self.make_order()
        self.assertEqual(lab_cost(o), Decimal("200"))
        bill = pay_lab_bill(o, self.staff, 200)
        o.refresh_from_db()
        self.assertEqual(o.lab_bill_status, "paid")
        with self.assertRaises(WorkflowError):
            pay_lab_bill(o, self.staff, 200)
        undo_lab_bill(bill)
        o.refresh_from_db()
        self.assertEqual(o.lab_bill_status, "unpaid")
        self.assertFalse(LabBill.objects.exists())

    def test_pages_via_panel(self):
        o = self.make_order()
        self.login(self.accountant)
        url = reverse("finance:lab_bills")
        page = self.client.get(url)
        self.assertContains(page, o.order_id)
        self.assertContains(page, 'value="200"')
        self.client.post(url, {"order": o.pk, "amount": "190", "note": "Thyrocare inv 12"})
        self.assertEqual(LabBill.objects.get().amount, 190)
        self.assertNotContains(self.client.get(url), f"/staff/orders/{o.order_id}/")
        self.assertContains(self.client.get(url + "?tab=paid"), "Thyrocare inv 12")
        url = reverse("finance:commissions")
        self.client.post(url, {"order": o.pk, "amount": "50"})
        self.assertEqual(CommissionReceived.objects.get().amount, 50)

    def test_canceled_orders_not_listed(self):
        o = self.make_order()
        cancel_order(o, self.staff, "x")
        self.login(self.accountant)
        self.assertNotContains(self.client.get(reverse("finance:lab_bills")), o.order_id)


class AccessTests(FinanceBase):
    def test_roles(self):
        self.login(self.general)
        self.assertEqual(self.client.get(reverse("finance:report_index")).status_code, 403)
        self.login(self.hr)
        self.assertEqual(self.client.get(reverse("finance:report", args=["orders"])).status_code, 200)
        self.assertEqual(self.client.get(reverse("finance:report", args=["income-statement"])).status_code, 403)
        self.assertEqual(self.client.get(reverse("finance:lab_bills")).status_code, 403)
        index = self.client.get(reverse("finance:report_index"))
        self.assertNotContains(index, "আয়-ব্যয় বিবরণী")
        self.login(self.customer)
        self.assertNotEqual(self.client.get(reverse("finance:report_index")).status_code, 200)


class ReportTests(FinanceBase):
    def setUp(self):
        self.today = timezone.localdate()
        o = self.make_order()  # মোট ৬০০, B2B ২০০
        o.referred_by = "ডা. করিম"
        o.save()
        add_payment(o, self.staff, 600, "bkash")
        pay_lab_bill(o, self.staff, 200)
        a = assign_provider(o, self.staff, self.provider, self.today, "8am-10am", 100)
        complete_assignment(a, self.staff)
        pay_provider(o.assignments.all(), self.staff)
        o2 = self.make_order()
        add_payment(o2, self.staff, 600, "cash")
        add_refund(o2, self.staff, 100, "cash")
        Expense.objects.create(category=self.cat, amount=150, expense_date=self.today)
        Expense.objects.create(category=self.cat, amount=999, expense_date=self.today - timedelta(days=400))
        self.order = o

    def test_income_statement_numbers(self):
        s = income_statement(self.today, self.today)
        self.assertEqual(s["received"], 1200)
        self.assertEqual(s["direct"], 100 + 200 + 100)  # রিফান্ড + ল্যাব বিল + সংগ্রহকারী
        self.assertEqual(s["other"], 150)
        self.assertEqual(s["net"], 1200 - 400 - 150)
        # অন্য সময়ের হিসাবে আজকের কিছু আসবে না
        old = income_statement(self.today - timedelta(days=400), self.today - timedelta(days=400))
        self.assertEqual((old["received"], old["other"]), (0, 999))

    def test_every_report_renders_and_csv(self):
        self.login(self.staff)
        q = f"?start={self.today}&end={self.today}"
        for slug, title, _, _ in REPORTS:
            resp = self.client.get(reverse("finance:report", args=[slug]) + q)
            self.assertContains(resp, title, msg_prefix=slug)
            if slug != "income-statement":
                csv = self.client.get(reverse("finance:report", args=[slug]) + q + "&format=csv")
                self.assertEqual(csv["Content-Type"], "text/csv; charset=utf-8", slug)
        resp = self.client.get(reverse("finance:report", args=["orders"]) + q)
        self.assertContains(resp, self.order.order_id)
        self.assertContains(self.client.get(reverse("finance:report", args=["referral"]) + q), "ডা. করিম")
        resp = self.client.get(reverse("finance:report", args=["service-orders"]) + q + f"&service={self.cbc.pk}")
        self.assertContains(resp, self.order.order_id)
        csv = self.client.get(reverse("finance:report", args=["payments"]) + q + "&format=csv")
        body = csv.content.decode("utf-8-sig")
        self.assertIn(self.order.order_id, body)
        self.assertIn("1200", body)

    def test_bad_range_falls_back(self):
        self.login(self.staff)
        resp = self.client.get(reverse("finance:report", args=["orders"]) + "?start=2026-12-10&end=2026-12-01")
        self.assertContains(resp, "শুরুর তারিখ শেষের তারিখের পরে")

    def test_expense_page_add_and_delete(self):
        self.login(self.accountant)
        url = reverse("finance:expenses")
        self.client.post(url, {"expense_date": self.today, "category": self.cat.pk, "amount": "75",
                               "description": "চা-নাস্তা"})
        e = Expense.objects.get(description="চা-নাস্তা")
        self.assertEqual(e.created_by, self.accountant)
        self.assertContains(self.client.get(url), "চা-নাস্তা")
        self.client.post(url, {"action": "delete", "id": e.pk})
        self.assertFalse(Expense.objects.filter(pk=e.pk).exists())

    def test_dashboard_today_counts(self):
        self.login(self.staff)
        resp = self.client.get(reverse("staff:dashboard"))
        self.assertEqual(resp.context["stats"]["new_today"], 2)
        self.assertEqual(resp.context["stats"]["month_received"], 1200)


