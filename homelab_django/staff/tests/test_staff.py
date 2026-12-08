import secrets
from datetime import timedelta
from decimal import Decimal

from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone

from accounts.models import User
from catalog.models import Lab, LabPrice, Service
from core.models import Notification
from locations.models import District, Division, Thana
from orders.models import Order, OrderItem, OrderStatus, ProviderAssignment
from orders.workflow import WorkflowError, add_payment, add_refund, assign_provider, cancel_order


@override_settings(SMS_ENABLED=False)
class StaffBase(TestCase):
    password = secrets.token_urlsafe(12)

    @classmethod
    def setUpTestData(cls):
        cls.lab = Lab.objects.create(code="A", name="Lab A")
        cls.cbc = Service.objects.create(code=1, name="CBC")
        LabPrice.objects.create(service=cls.cbc, lab=cls.lab, price=400, b2b_price=200)
        div = Division.objects.create(name="Dhaka", bn_name="ঢাকা")
        dist = District.objects.create(division=div, name="Dhaka", bn_name="ঢাকা")
        cls.thana = Thana.objects.create(district=dist, name="Mirpur", bn_name="মিরপুর")
        cls.staff = User.objects.create_user("01700000001", cls.password, name="Staff", is_staff=True,
                                             role=User.Role.ADMIN)
        cls.provider = User.objects.create_user("01700000002", cls.password, name="Provider",
                                                role=User.Role.PROVIDER)
        cls.customer = User.objects.create_user("01700000003", cls.password, name="Customer")

    def make_order(self):
        o = Order.objects.create(lab=self.lab, patient_name="রহিম", contact_no="01711111111", address="ঢাকা",
                                 collection_charge=200)
        OrderItem.objects.create(order=o, service=self.cbc, price=400, b2b_price=200)
        o.recalculate()
        o.save()
        return o


class WorkflowTests(StaffBase):
    def test_payment_due_and_discount(self):
        o = self.make_order()
        self.assertEqual(o.due, 600)
        with self.assertRaises(WorkflowError):
            add_payment(o, self.staff, 700, "cash")
        add_payment(o, self.staff, 300, "bkash")
        self.assertEqual((o.due, o.payment_status), (300, "partial-paid"))
        add_payment(o, self.staff, 250, "cash", extra_discount=50)
        self.assertEqual((o.due, o.payment_status, o.discount_amount), (0, "discount-paid", 50))
        self.assertEqual(o.payments.last().type, "new")
        self.assertEqual(o.payments.first().type, "due")

    def test_refund_limited_to_received(self):
        o = self.make_order()
        add_payment(o, self.staff, 600, "cash")
        with self.assertRaises(WorkflowError):
            add_refund(o, self.staff, 700, "cash")
        add_refund(o, self.staff, 600, "cash", "বাতিল")
        self.assertEqual(o.refund_amount, 600)

    def test_assign_and_complete_moves_order_status(self):
        o = self.make_order()
        a = assign_provider(o, self.staff, self.provider, timezone.localdate(), "8am-10am", 100)
        o.refresh_from_db()
        self.assertEqual(o.status, OrderStatus.ASSIGNED)
        self.assertTrue(Notification.objects.filter(user=self.provider).exists())
        # নতুন কাউকে দিলে আগেরটা বাতিল
        a2 = assign_provider(o, self.staff, self.provider, timezone.localdate(), "10am-12pm")
        a.refresh_from_db()
        self.assertEqual(a.status, ProviderAssignment.Status.CANCELED)
        self.client.login(username=self.provider.phone, password=self.password)
        self.client.post(reverse("staff:assignment_update", args=[a2.pk]), {"action": "complete"})
        o.refresh_from_db()
        self.assertEqual(o.status, OrderStatus.COLLECTED)
        self.assertEqual(o.items.first().status, OrderStatus.COLLECTED)

    def test_cancel(self):
        o = self.make_order()
        cancel_order(o, self.staff, "রোগী না করেছেন")
        self.assertEqual((o.status, o.payment_status), ("canceled", "canceled"))
        with self.assertRaises(WorkflowError):
            add_payment(o, self.staff, 100, "cash")


class StaffViewTests(StaffBase):
    def test_access_control(self):
        url = reverse("staff:dashboard")
        self.assertEqual(self.client.get(url).status_code, 302)  # লগইন পেজে
        self.client.login(username=self.customer.phone, password=self.password)
        self.assertEqual(self.client.get(url).status_code, 403)
        self.assertEqual(self.client.get(reverse("staff:my_collections")).status_code, 403)
        self.client.login(username=self.provider.phone, password=self.password)
        self.assertEqual(self.client.get(url).status_code, 403)
        self.assertEqual(self.client.get(reverse("staff:my_collections")).status_code, 200)

    def test_pages_render(self):
        o = self.make_order()
        self.client.login(username=self.staff.phone, password=self.password)
        for name, args in [("dashboard", []), ("order_list", []), ("order_create", []), ("assignments", []),
                           ("prescriptions", []), ("notifications", []), ("order_detail", [o.order_id]),
                           ("order_invoice", [o.order_id])]:
            self.assertEqual(self.client.get(reverse("staff:" + name, args=args)).status_code, 200, name)
        r = self.client.get(reverse("staff:order_list"), {"q": "রহিম", "due": "on"})
        self.assertContains(r, o.order_id)

    def test_order_detail_payment_action(self):
        o = self.make_order()
        self.client.login(username=self.staff.phone, password=self.password)
        url = reverse("staff:order_detail", args=[o.order_id])
        r = self.client.post(url, {"action": "payment", "payment-amount": "600", "payment-method": "bkash",
                                   "payment-extra_discount": "0", "payment-note": "TX1"})
        self.assertRedirects(r, url)
        o.refresh_from_db()
        self.assertEqual(o.payment_status, "paid")
        r = self.client.post(url, {"action": "payment", "payment-amount": "10", "payment-method": "cash"})
        self.assertContains(r, "বকেয়া ৳0")

    def test_phone_order(self):
        self.client.login(username=self.staff.phone, password=self.password)
        r = self.client.post(reverse("staff:order_create"), {
            "lab": self.lab.pk, "services": [self.cbc.pk], "patient_name": "করিম", "age_years": 30,
            "gender": "male", "contact_no": self.customer.phone, "thana": self.thana.pk, "address": "রোড ২",
            "sample_collection_date": timezone.localdate().isoformat(), "time_slot": "8am-10am",
            "report_mode": "soft-copy", "collection_charge": "150", "material_cost": "50", "extra_discount": "20"})
        o = Order.objects.get()
        self.assertRedirects(r, reverse("staff:order_detail", args=[o.order_id]))
        self.assertEqual((o.source, o.status, o.customer, o.created_by), ("on-call", "confirmed", self.customer,
                                                                          self.staff))
        self.assertEqual(o.total, Decimal("400") - 20 + 150 + 50)

    def test_poll_returns_new_notifications(self):
        self.client.login(username=self.staff.phone, password=self.password)
        r = self.client.get(reverse("staff:notifications_poll")).json()
        n = Notification.objects.create(message="নতুন অর্ডার", audience="admin")
        r2 = self.client.get(reverse("staff:notifications_poll"), {"since": r["latest_id"]}).json()
        self.assertEqual([x["id"] for x in r2["new"]], [n.pk])
        self.assertEqual(r2["unread"], 1)

    def test_provider_bill_payment(self):
        o = self.make_order()
        a = assign_provider(o, self.staff, self.provider, timezone.localdate(), "8am-10am", 120)
        a.status = ProviderAssignment.Status.COMPLETED
        a.save()
        self.client.login(username=self.staff.phone, password=self.password)
        self.client.post(reverse("staff:assignments") + "?tab=unpaid", {"action": "pay", "ids": [a.pk]})
        a.refresh_from_db()
        self.assertTrue(a.is_paid)
