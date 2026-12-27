"""প্রেসক্রিপশন, রিপোর্ট খোঁজা, প্রশ্নোত্তর ও অ্যাকাউন্টের পেজ।"""
import secrets
import shutil
import tempfile

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from django.urls import reverse

from accounts.forms import normalize_phone
from accounts.models import User
from accounts.tests.utils import SentCodes
from catalog.models import Lab
from core.faq import faq_groups
from orders.models import Order


class PublicFormTests(SentCodes, TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.order = Order.objects.create(lab=Lab.objects.create(code="A", name="Lab A"), patient_name="Karim",
                                         contact_no="01722222222", address="Y")

    def test_bangla_digits_and_hash_are_accepted(self):
        self.assertEqual(normalize_phone("+৮৮০ ১৭২২-২২২২২২"), "01722222222")
        bangla = self.order.order_id.translate(str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯"))
        r = self.client.post(reverse("orders:track"), {"order_id": f"# {bangla}", "contact_no": "০১৭২২২২২২২২"})
        self.assertRedirects(r, reverse("orders:order_detail", args=[self.order.order_id]))

    def test_track_page_lists_only_own_orders(self):
        self.assertEqual(self.client.get(reverse("orders:track")).context["recent"], [])
        self.client.post(reverse("orders:track"), {"order_id": self.order.order_id, "contact_no": "01722222222"})
        self.assertEqual(self.client.get(reverse("orders:track")).context["recent"], [self.order])
        user = User.objects.create_user(phone="01733333333", password=None, name="B")
        mine = Order.objects.create(lab=self.order.lab, patient_name="B", contact_no=user.phone, address="Y", customer=user)
        self.client.logout()  # নতুন সেশন
        self.client.force_login(user)
        self.assertEqual(self.client.get(reverse("orders:track")).context["recent"], [mine])

    def test_prescription_thanks_is_shown_once(self):
        tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, tmp, ignore_errors=True)
        url = reverse("orders:upload_prescription")
        with self.settings(PRIVATE_MEDIA_ROOT=tmp):
            r = self.client.post(url, {"name": "করিম", "contact_no": "01733333333",
                                       "image": SimpleUploadedFile("rx.jpg", b"\xff\xd8\xff")}, follow=True)
        self.assertContains(r, "প্রেসক্রিপশন পেয়েছি")
        self.assertContains(r, "01733333333")
        self.assertNotContains(self.client.get(url), "প্রেসক্রিপশন পেয়েছি")

    def test_faq_has_every_question_with_a_picture(self):
        r = self.client.get(reverse("core:faq"))
        keys = [i["key"] for g in faq_groups() for i in g["items"]]
        self.assertEqual(len(keys), len(set(keys)))
        for g in faq_groups():
            for i in g["items"]:
                self.assertContains(r, i["q"])
                self.assertContains(r, f'data-panel="{i["panel"]}"')

    def test_signup_with_code_and_clock(self):
        r = self.client.post(reverse("accounts:signup"), {"name": "Rahim", "phone": "০১৭৪৪৪৪৪৪৪৪"}, follow=True)
        self.assertGreater(r.context["seconds_left"], 290)
        self.assertLessEqual(r.context["seconds_left"], 300)
        password = secrets.token_urlsafe(12)
        code = self.sent_code().translate(str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯"))
        self.client.post(reverse("accounts:signup_verify"), {"code": code, "password1": password, "password2": password})
        self.assertTrue(User.objects.get(phone="01744444444").check_password(password))
