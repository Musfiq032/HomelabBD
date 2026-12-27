"""প্রোফাইল, পাসওয়ার্ড বদল আর পুরনো অর্ডার আবার নেওয়া।"""
import secrets
from datetime import date, timedelta

from django.test import TestCase
from django.urls import reverse
from django.utils import timezone

from accounts.models import User
from catalog.models import Lab, LabPrice, Service, ServiceGroup
from orders.cart import SESSION_KEY
from orders.models import Order, OrderItem, OrderStatus
from reports.models import Report


class ProfileTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.old = secrets.token_urlsafe(12)
        cls.user = User.objects.create_user(phone="01733333333", password=cls.old, name="Karim",
                                            date_of_birth=date(1990, 5, 3))
        cls.other = User.objects.create_user(phone="01744444444", password=None, name="Other")
        cls.lab = Lab.objects.create(code="A", name="Lab A")
        group = ServiceGroup.objects.create(name="G")
        cls.tests = [Service.objects.create(name=n, code=i, group=group) for i, n in enumerate(("CBC", "Lipid Profile"), 1)]
        for s in cls.tests:
            LabPrice.objects.create(lab=cls.lab, service=s, price=400, b2b_price=300)

    def setUp(self):
        self.client.force_login(self.user)
        self.url = reverse("accounts:profile")

    def order(self, user=None, days=1, **extra):
        o = Order.objects.create(lab=self.lab, customer=user or self.user, patient_name="Karim", address="Y",
                                 contact_no="01733333333",
                                 sample_collection_date=timezone.localdate() + timedelta(days), **extra)
        for s in self.tests:
            OrderItem.objects.create(order=o, service=s, price=400)
        return o

    def test_empty_profile_opens(self):
        r = self.client.get(self.url)
        self.assertIsNone(r.context["current"])
        self.assertContains(r, 'value="1990-05-03"')  # type=date ঘরে সেভ করা জন্ম তারিখ বসে

    def test_nearest_running_order_and_own_reports_only(self):
        self.order(days=5)
        near = self.order(days=1, status=OrderStatus.CONFIRMED)
        done = self.order(days=-9, status=OrderStatus.COMPLETE)
        mine = Report.objects.create(order=done, file="reports/a.pdf")
        Report.objects.create(order=done, file="reports/b.pdf", file_removed_at=timezone.now())
        Report.objects.create(order=self.order(self.other), file="reports/c.pdf")
        r = self.client.get(self.url)
        self.assertEqual(r.context["current"], near)
        self.assertEqual(r.context["current"].day_word, "আগামীকাল")
        self.assertEqual(r.context["current"].fasting, ["Lipid Profile"])
        self.assertEqual(r.context["more_running"], 1)
        self.assertEqual(r.context["reports"], [mine])
        self.assertEqual(r.context["order_count"], 3)

    def test_save_details(self):
        data = {"form": "me", "name": "Rahim", "date_of_birth": "1991-01-02", "gender": "male", "address": "Dhaka"}
        self.assertRedirects(self.client.post(self.url, data), self.url)
        self.user.refresh_from_db()
        self.assertEqual((self.user.name, self.user.date_of_birth), ("Rahim", date(1991, 1, 2)))
        future = {**data, "name": "", "date_of_birth": str(timezone.localdate() + timedelta(2))}
        r = self.client.post(self.url, future)
        self.assertEqual(set(r.context["form"].errors), {"name", "date_of_birth"})
        self.assertEqual(r.context["saved"].name, "Rahim")

    def test_change_password_needs_the_old_one_and_keeps_login(self):
        new = secrets.token_urlsafe(12)
        data = {"form": "password", "old_password": "x", "password1": new, "password2": new}
        self.assertIn("old_password", self.client.post(self.url, data).context["password_form"].errors)
        self.assertRedirects(self.client.post(self.url, {**data, "old_password": self.old}), self.url)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password(new))

    def test_order_again(self):
        o = self.order(days=-9)
        Service.objects.filter(pk=self.tests[1].pk).update(status="inactive")
        r = self.client.post(reverse("orders:order_again", args=[o.order_id]))
        self.assertRedirects(r, reverse("orders:cart"))
        cart = self.client.session[SESSION_KEY]
        self.assertEqual((cart["services"], cart["lab"]), ([self.tests[0].pk], self.lab.pk))
        other = self.order(self.other)
        self.assertEqual(self.client.post(reverse("orders:order_again", args=[other.order_id])).status_code, 404)
