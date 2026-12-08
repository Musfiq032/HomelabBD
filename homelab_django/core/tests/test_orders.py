import secrets

from django.test import TestCase
from django.utils import timezone

from accounts.models import User
from catalog.models import Lab, Service
from orders.models import Order, OrderItem, Payment


class OrderModelTests(TestCase):
    def setUp(self):
        self.lab = Lab.objects.create(code="L1", name="Lab")
        self.service = Service.objects.create(code=1, name="CBC")

    def make_order(self):
        return Order.objects.create(lab=self.lab, patient_name="রহিম", contact_no="01711111111", address="ঢাকা")

    def test_order_id_follows_old_format(self):
        prefix = timezone.localdate().strftime("%y")
        self.assertEqual(self.make_order().order_id, f"{prefix}000001")
        self.assertEqual(self.make_order().order_id, f"{prefix}000002")

    def test_recalculate_totals_and_payment_status(self):
        o = self.make_order()
        OrderItem.objects.create(order=o, service=self.service, price=500)
        o.collection_charge = 100
        o.recalculate()
        self.assertEqual((o.total, o.due, o.payment_status), (600, 600, "unpaid"))
        Payment.objects.create(order=o, amount=200)
        o.recalculate()
        self.assertEqual((o.due, o.payment_status), (400, "partial-paid"))
        Payment.objects.create(order=o, amount=400)
        o.recalculate()
        self.assertEqual(o.payment_status, "paid")


class UserTests(TestCase):
    # টেস্টের পাসওয়ার্ড প্রতিবার র‍্যান্ডম তৈরি হয়, কোডে কোনো পাসওয়ার্ড লেখা থাকে না
    password = secrets.token_urlsafe(12)

    def test_phone_login(self):
        User.objects.create_user("01722222222", self.password, name="Test")
        self.assertTrue(self.client.login(username="01722222222", password=self.password))

    def test_inactive_user_cannot_login(self):
        User.objects.create_user("01733333333", self.password, name="Test", status="deactive")
        self.assertFalse(self.client.login(username="01733333333", password=self.password))
