"""স্টাফদের দ্বিতীয় ধাপ: চালু করা, কোড, ব্যাকআপ কোড, রিসেট।"""
import secrets
from unittest import mock

from django.core.management import call_command
from django.test import TestCase
from django.urls import reverse
from django_otp.oath import TOTP
from django_otp.plugins.otp_static.models import StaticDevice, StaticToken
from django_otp.plugins.otp_totp.models import TOTPDevice

from accounts.models import User

NOW = 1_800_000_000


class TwoFactorTests(TestCase):
    def setUp(self):
        self.password = secrets.token_urlsafe(12)
        self.user = User.objects.create_user("01700000001", self.password, name="Staff", is_staff=True,
                                             role=User.Role.ADMIN)
        self.panel, self.gate = reverse("staff:dashboard"), reverse("accounts:two_factor")
        self.setup_url = reverse("accounts:two_factor_setup")
        self.at(NOW)

    def at(self, moment):
        self.now = moment
        patcher = mock.patch("time.time", return_value=moment)
        patcher.start()
        self.addCleanup(patcher.stop)

    def wait_over(self):
        """ভুল কোডের পর অপেক্ষার সময় শেষ হয়েছে ধরে নেয়।"""
        for model in (TOTPDevice, StaticDevice):
            model.objects.update(throttling_failure_timestamp=None, throttling_failure_count=0)

    def login(self):
        self.client.logout()
        return self.client.post(reverse("accounts:login"), {"username": self.user.phone, "password": self.password,
                                                            "next": self.panel}, follow=True)

    def code(self, device=None):
        totp = TOTP((device or TOTPDevice.objects.get(user=self.user)).bin_key)
        totp.time = self.now
        return f"{totp.token():06d}"

    def enroll(self):
        self.login()
        r = self.client.post(self.setup_url, {"code": self.code(), "next": self.panel})
        return r.context["codes"]

    def test_first_login_must_set_up_then_every_login_needs_a_code(self):
        r = self.login()
        self.assertEqual(r.redirect_chain[-1][0].split("?")[0], self.setup_url)
        self.assertContains(r, "data:image/svg+xml")
        self.assertEqual(self.client.get("/office/").status_code, 302)
        self.assertContains(self.client.post(self.setup_url, {"code": "abc"}), "কোডটি সঠিক নয়")
        self.wait_over()
        self.at(NOW + 60)
        r = self.client.post(self.setup_url, {"code": self.code(), "next": self.panel})
        self.assertEqual(len(r.context["codes"]), 10)
        self.assertEqual(r.context["next"], self.panel)
        self.assertEqual(self.client.get(self.panel).status_code, 200)

        r = self.login()
        self.assertEqual(r.redirect_chain[-1][0].split("?")[0], self.gate)
        self.assertEqual(self.client.get(self.panel).status_code, 302)
        self.at(NOW + 120)
        r = self.client.post(self.gate, {"code": self.code(), "next": self.panel})
        self.assertRedirects(r, self.panel)

    def test_same_code_works_once(self):
        self.enroll()
        used = self.code()
        self.login()
        self.client.post(self.gate, {"code": used})
        self.assertEqual(self.client.get(self.panel).status_code, 302)

    def test_wrong_codes_slow_down(self):
        self.enroll()
        self.at(NOW + 60)
        self.login()
        self.client.post(self.gate, {"code": "000000" if self.code() != "000000" else "111111"})
        self.assertContains(self.client.post(self.gate, {"code": self.code()}), "একটু অপেক্ষা করে")

    def test_backup_code_works_once_and_is_hashed(self):
        code = self.enroll()[0]
        self.assertFalse(StaticToken.objects.filter(token__in=[code, code.replace("-", "")]).exists())
        self.login()
        self.assertRedirects(self.client.post(self.gate, {"code": code.upper(), "next": self.panel}), self.panel)
        self.login()
        self.client.post(self.gate, {"code": code})
        self.assertEqual(self.client.get(self.panel).status_code, 302)

    def test_setup_cannot_replace_a_working_phone(self):
        self.enroll()
        key = TOTPDevice.objects.get().key
        self.login()  # শুধু পাসওয়ার্ড জানা
        self.assertEqual(self.client.get(self.setup_url).status_code, 302)
        self.assertEqual(self.client.get(reverse("accounts:two_factor_manage")).status_code, 302)
        self.assertEqual(TOTPDevice.objects.get().key, key)

    def test_setup_key_belongs_to_one_session(self):
        self.login()
        first = TOTPDevice.objects.get().key
        self.login()
        self.assertNotEqual(TOTPDevice.objects.get().key, first)

    def test_move_to_a_new_phone_and_new_codes_need_a_code(self):
        old = self.enroll()
        url = reverse("accounts:two_factor_manage")
        self.client.post(url, {"code": "zzz", "do": "move"})
        self.assertTrue(TOTPDevice.objects.filter(confirmed=True).exists())
        self.wait_over()
        self.at(NOW + 60)
        r = self.client.post(url, {"code": self.code(), "do": "codes"})
        self.assertFalse(set(old) & set(r.context["codes"]))
        self.assertRedirects(self.client.post(url, {"code": r.context["codes"][0], "do": "move"}), self.setup_url)
        self.assertEqual(self.client.get(self.panel).status_code, 302)

    def test_reset_command_closes_open_sessions(self):
        self.enroll()
        self.assertEqual(self.client.get(self.panel).status_code, 200)
        call_command("reset_2fa", self.user.phone, stdout=mock.Mock())
        self.assertEqual(self.client.get(self.panel).status_code, 302)

    def test_only_for_staff_and_no_outside_redirect(self):
        customer = User.objects.create_user("01700000003", None, name="C")
        self.client.force_login(customer)
        self.assertEqual(self.client.get(self.gate).status_code, 403)
        self.enroll()
        r = self.client.get(self.gate + "?next=https://evil.example/")
        self.assertRedirects(r, reverse("staff:home"), fetch_redirect_response=False)
