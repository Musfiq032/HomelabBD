import secrets
import shutil
import tempfile
from datetime import datetime, timedelta

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone

from accounts.models import User
from catalog.models import Lab, LabPrice, Package, Service
from core.models import Notification, SiteSetting
from locations.models import District, Division, Thana
from orders.forms import slot_available
from orders.models import Coupon, Order, Prescription


@override_settings(SMS_ENABLED=False)
class CheckoutTests(TestCase):
    password = secrets.token_urlsafe(12)

    @classmethod
    def setUpTestData(cls):
        cls.lab_a = Lab.objects.create(code="A", name="Lab A")
        cls.lab_b = Lab.objects.create(code="B", name="Lab B")
        cls.cbc = Service.objects.create(code=1, name="CBC")
        cls.rbs = Service.objects.create(code=2, name="RBS")
        LabPrice.objects.create(service=cls.cbc, lab=cls.lab_a, price=400, b2b_price=200)
        LabPrice.objects.create(service=cls.cbc, lab=cls.lab_b, price=500, b2b_price=300)
        LabPrice.objects.create(service=cls.rbs, lab=cls.lab_a, price=200, b2b_price=80)
        div = Division.objects.create(name="Dhaka", bn_name="ঢাকা")
        dist = District.objects.create(division=div, name="Dhaka", bn_name="ঢাকা", is_serviceable=True)
        cls.thana = Thana.objects.create(district=dist, name="Mirpur", bn_name="মিরপুর")
        cls.user = User.objects.create_user("01711111111", cls.password, name="রহিম")
        SiteSetting.objects.create(name="Collection charge", value="200")
        SiteSetting.objects.create(name="Material cost", value="50")
        SiteSetting.objects.create(name="Hard copy charge", value="100")

    def checkout_data(self, **extra):
        data = {"patient_name": "রহিম", "age_years": 40, "gender": "male", "contact_no": "01711111111",
                "thana": self.thana.pk, "address": "রোড ১", "report_mode": "soft-copy",
                "sample_collection_date": (timezone.localdate() + timedelta(days=1)).isoformat(),
                "time_slot": "8am-10am"}
        data.update(extra)
        return data

    def test_cart_lab_comparison_and_switch(self):
        self.client.post(reverse("orders:cart_add_service", args=[self.cbc.pk]), {"lab": self.lab_b.pk})
        r = self.client.get(reverse("orders:cart"))
        self.assertEqual(r.context["s"]["lab"], self.lab_b)
        self.client.post(reverse("orders:cart_add_service", args=[self.rbs.pk]))
        r = self.client.get(reverse("orders:cart"))
        self.assertEqual([m.name for m in r.context["s"]["missing"]], ["RBS"])  # Lab B-তে RBS নেই
        self.client.post(reverse("orders:cart_set_lab"), {"lab": self.lab_a.pk})
        r = self.client.get(reverse("orders:cart"))
        self.assertEqual(r.context["s"]["subtotal"], 600)
        self.assertEqual(r.context["grand_total"], 850)  # 600 + 200 + 50

    def test_package_covers_its_tests_and_reports_lab_change(self):
        pkg = Package.objects.create(name="Basic", lab=self.lab_a, discount_percentage=0)
        pkg.services.set([self.cbc])
        self.client.post(reverse("orders:cart_add_service", args=[self.cbc.pk]), {"lab": self.lab_b.pk})
        r = self.client.post(reverse("orders:cart_add_package", args=[pkg.pk]), follow=True)
        msgs = [str(m) for m in r.context["messages"]]
        self.assertTrue(any("প্যাকেজেই আছে" in m for m in msgs))
        self.assertEqual(r.context["s"]["lines"], [])  # CBC আর আলাদাভাবে নেই
        self.assertEqual(r.context["s"]["subtotal"], 400)  # শুধু প্যাকেজের CBC, দুবার না
        # প্যাকেজের টেস্ট আবার আলাদা করে যোগ করা যায় না
        r = self.client.post(reverse("orders:cart_add_service", args=[self.cbc.pk]), {"lab": self.lab_a.pk},
                             follow=True)
        self.assertTrue(any("প্যাকেজেই আছে" in str(m) for m in r.context["messages"]))
        # প্যাকেজ সরালে আগে আলাদা করে যোগ করা CBC আবার কার্টে ফিরে আসে
        self.assertEqual(r.context["cart_count"], 1)  # হেডারের ব্যাজ: শুধু প্যাকেজ
        r = self.client.post(reverse("orders:cart_remove_package"), follow=True)
        self.assertEqual([l["service"] for l in r.context["s"]["lines"]], [self.cbc])
        self.assertTrue(any("ফিরে এসেছে" in str(m) for m in r.context["messages"]))
        self.assertEqual(r.context["cart_count"], 1)

    def test_package_warns_about_earlier_tests_its_lab_lacks(self):
        dengue = Service.objects.create(code=3, name="Dengue NS1")
        LabPrice.objects.create(service=dengue, lab=self.lab_b, price=600, b2b_price=300)
        pkg = Package.objects.create(name="Basic", lab=self.lab_a, discount_percentage=0)
        pkg.services.set([self.cbc])
        self.client.post(reverse("orders:cart_add_service", args=[dengue.pk]), {"lab": self.lab_b.pk})
        r = self.client.post(reverse("orders:cart_add_package", args=[pkg.pk]), follow=True)
        self.assertTrue(any("Dengue NS1 Lab A-এ হয় না" in str(m) for m in r.context["messages"]))

    def test_checkout_with_only_deactivated_package_makes_no_order(self):
        pkg = Package.objects.create(name="Basic", lab=self.lab_a, discount_percentage=0)
        pkg.services.set([self.cbc])
        self.client.login(username="01711111111", password=self.password)
        self.client.post(reverse("orders:cart_add_package", args=[pkg.pk]))
        Package.objects.filter(pk=pkg.pk).update(status="deactive")
        r = self.client.post(reverse("orders:checkout"), self.checkout_data())
        self.assertRedirects(r, reverse("catalog:service_list"), fetch_redirect_response=False)
        self.assertFalse(Order.objects.exists())

    def test_back_url_to_other_site_is_ignored(self):
        r = self.client.post(reverse("orders:cart_add_service", args=[self.cbc.pk]),
                             {"lab": self.lab_a.pk, "back": "https://evil.example/"})
        self.assertEqual(r["Location"], self.cbc.get_absolute_url())

    def test_deactivated_package_does_not_block_its_tests(self):
        pkg = Package.objects.create(name="Basic", lab=self.lab_a, discount_percentage=0)
        pkg.services.set([self.cbc])
        self.client.post(reverse("orders:cart_add_package", args=[pkg.pk]))
        Package.objects.filter(pk=pkg.pk).update(status="deactive")
        r = self.client.post(reverse("orders:cart_add_service", args=[self.cbc.pk]), {"lab": self.lab_a.pk},
                             follow=True)
        self.assertTrue(any("কার্টে যোগ হয়েছে" in str(m) for m in r.context["messages"]))
        self.assertIsNone(self.client.session["cart"]["package"])
        r = self.client.get(reverse("orders:cart"))
        self.assertEqual(r.context["s"]["subtotal"], 400)

    def test_test_missing_at_package_lab_is_refused(self):
        dengue = Service.objects.create(code=3, name="Dengue NS1")
        LabPrice.objects.create(service=dengue, lab=self.lab_b, price=600, b2b_price=300)
        pkg = Package.objects.create(name="Basic", lab=self.lab_a, discount_percentage=0)
        pkg.services.set([self.cbc])
        self.client.post(reverse("orders:cart_add_package", args=[pkg.pk]))
        r = self.client.post(reverse("orders:cart_add_service", args=[dengue.pk]), {"lab": self.lab_b.pk},
                             follow=True)
        self.assertTrue(any("Lab A-এ হয় না" in str(m) for m in r.context["messages"]))
        self.assertNotIn(dengue.pk, self.client.session["cart"]["services"])

    def test_adding_same_test_twice_says_already_in_cart(self):
        self.client.post(reverse("orders:cart_add_service", args=[self.cbc.pk]), {"lab": self.lab_a.pk})
        r = self.client.post(reverse("orders:cart_add_service", args=[self.cbc.pk]), {"lab": self.lab_a.pk},
                             follow=True)
        self.assertTrue(any("আগে থেকেই কার্টে" in str(m) for m in r.context["messages"]))

    def test_bad_lab_value_is_ignored(self):
        r = self.client.post(reverse("orders:cart_add_service", args=[self.cbc.pk]), {"lab": "abc"})
        self.assertEqual(r.status_code, 302)
        self.assertEqual(self.client.session["cart"]["services"], [self.cbc.pk])

    def test_staff_summary_does_not_charge_package_test_twice(self):
        from orders.services import build_summary
        pkg = Package.objects.create(name="Basic", lab=self.lab_a, discount_percentage=0)
        pkg.services.set([self.cbc])
        summary = build_summary(self.lab_a, [self.cbc, self.rbs], pkg)
        self.assertEqual(summary["subtotal"], 600)  # প্যাকেজের CBC 400 + RBS 200
        self.assertEqual([l["service"] for l in summary["lines"]], [self.rbs])

    def test_package_from_other_lab_tells_customer(self):
        pkg = Package.objects.create(name="Basic", lab=self.lab_a, discount_percentage=0)
        pkg.services.set([self.rbs])
        self.client.post(reverse("orders:cart_add_service", args=[self.cbc.pk]), {"lab": self.lab_b.pk})
        r = self.client.post(reverse("orders:cart_add_package", args=[pkg.pk]), follow=True)
        self.assertTrue(any("ল্যাবও" in str(m) for m in r.context["messages"]))
        self.assertEqual(r.context["s"]["lab"], self.lab_a)

    def test_old_session_with_duplicate_is_not_charged_twice(self):
        pkg = Package.objects.create(name="Basic", lab=self.lab_a, discount_percentage=0)
        pkg.services.set([self.cbc])
        session = self.client.session
        session["cart"] = {"services": [self.cbc.pk], "package": pkg.pk, "lab": self.lab_a.pk, "coupon": None}
        session.save()
        r = self.client.get(reverse("orders:cart"))
        self.assertEqual(r.context["s"]["subtotal"], 400)

    def test_checkout_requires_login(self):
        self.client.post(reverse("orders:cart_add_service", args=[self.cbc.pk]), {"lab": self.lab_a.pk})
        r = self.client.get(reverse("orders:checkout"))
        self.assertEqual(r.status_code, 302)
        self.assertIn(reverse("accounts:login"), r["Location"])

    def test_full_checkout_with_coupon_and_hard_copy(self):
        Coupon.objects.create(code="NEW10", type="percent", value=10)
        self.client.login(username="01711111111", password=self.password)
        self.client.post(reverse("orders:cart_add_service", args=[self.cbc.pk]), {"lab": self.lab_a.pk})
        self.client.post(reverse("orders:cart_add_service", args=[self.rbs.pk]), {"lab": self.lab_a.pk})
        r = self.client.post(reverse("orders:checkout"),
                             self.checkout_data(coupon_code="new10", report_mode="both"))
        order = Order.objects.get()
        self.assertRedirects(r, reverse("orders:order_detail", args=[order.order_id]))
        self.assertEqual(order.subtotal, 600)
        self.assertEqual(order.discount_amount, 60)
        self.assertEqual(order.collection_charge, 300)  # 200 + হার্ড কপি 100
        self.assertEqual(order.total, 600 - 60 + 300 + 50)
        self.assertEqual(order.due, order.total)
        self.assertEqual(order.customer, self.user)
        self.assertEqual(order.items.count(), 2)
        self.assertEqual(sum(i.b2b_price for i in order.items.all()), 280)
        self.assertEqual(order.coupon.usages.count(), 1)
        self.assertTrue(Notification.objects.filter(message__contains=order.order_id).exists())
        self.assertNotIn("cart", self.client.session)
        # একই কুপন আবার ব্যবহার করা যাবে না (user_limit=1)
        self.client.post(reverse("orders:cart_add_service", args=[self.cbc.pk]), {"lab": self.lab_a.pk})
        r = self.client.post(reverse("orders:checkout"), self.checkout_data(coupon_code="NEW10"))
        self.assertContains(r, "আগেই ব্যবহার")

    def test_package_checkout(self):
        pkg = Package.objects.create(name="Basic", lab=self.lab_a, discount_percentage=25)
        pkg.services.set([self.cbc, self.rbs])
        self.client.login(username="01711111111", password=self.password)
        self.client.post(reverse("orders:cart_add_package", args=[pkg.pk]))
        self.client.post(reverse("orders:checkout"), self.checkout_data())
        order = Order.objects.get()
        self.assertEqual((order.type, order.package, order.subtotal, order.discount_amount), ("package", pkg, 600, 150))

    def test_past_date_rejected(self):
        self.client.login(username="01711111111", password=self.password)
        self.client.post(reverse("orders:cart_add_service", args=[self.cbc.pk]), {"lab": self.lab_a.pk})
        r = self.client.post(reverse("orders:checkout"), self.checkout_data(
            sample_collection_date=(timezone.localdate() - timedelta(days=1)).isoformat()))
        self.assertFalse(Order.objects.exists())
        self.assertContains(r, "৩০ দিনের মধ্যে")

    def test_slot_rule(self):
        now = timezone.make_aware(datetime(2026, 1, 1, 11, 30))
        self.assertFalse(slot_available(now.date(), "12pm-2pm", now))
        self.assertTrue(slot_available(now.date(), "2pm-4pm", now))
        self.assertTrue(slot_available(now.date() + timedelta(days=1), "8am-10am", now))

    def test_order_visibility(self):
        order = Order.objects.create(lab=self.lab_a, patient_name="X", contact_no="01722222222", address="Y")
        url = reverse("orders:order_detail", args=[order.order_id])
        self.assertEqual(self.client.get(url).status_code, 404)
        r = self.client.post(reverse("orders:track"), {"order_id": order.order_id, "contact_no": "01711111111"})
        self.assertContains(r, "পাওয়া যায়নি")
        r = self.client.post(reverse("orders:track"), {"order_id": order.order_id, "contact_no": "01722222222"})
        self.assertRedirects(r, url)
        self.assertEqual(self.client.get(url).status_code, 200)

    def test_prescription_upload(self):
        tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, tmp, ignore_errors=True)
        with self.settings(PRIVATE_MEDIA_ROOT=tmp):
            self._upload_prescription()
            self.assertTrue(Prescription.objects.get().image.path.startswith(tmp))

    def _upload_prescription(self):
        f = SimpleUploadedFile("rx.jpg", b"\xff\xd8\xff" + b"0" * 100, content_type="image/jpeg")
        r = self.client.post(reverse("orders:upload_prescription"),
                             {"name": "করিম", "contact_no": "01733333333", "image": f})
        self.assertEqual(r.status_code, 302)
        self.assertEqual(Prescription.objects.count(), 1)
        bad = SimpleUploadedFile("rx.exe", b"MZ", content_type="application/octet-stream")
        r = self.client.post(reverse("orders:upload_prescription"),
                             {"name": "করিম", "contact_no": "01733333333", "image": bad})
        self.assertEqual(Prescription.objects.count(), 1)


class AdminNoTimezoneTruncTests(TestCase):
    def test_order_admin_does_not_use_datetime_hierarchy(self):
        """cPanel MySQL-এ টাইমজোন টেবিল নেই: DateTimeField-এ date_hierarchy দিলে /office/orders/order/ 500 দেয়।"""
        from django.contrib import admin
        from django.db import models as m
        for model, model_admin in admin.site._registry.items():
            if model_admin.date_hierarchy:
                field = model._meta.get_field(model_admin.date_hierarchy)
                self.assertNotIsInstance(field, m.DateTimeField, f"{model.__name__}: {model_admin.date_hierarchy}")
