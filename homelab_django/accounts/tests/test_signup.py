import secrets

from django.test import TestCase, override_settings
from django.urls import reverse

from accounts.forms import normalize_phone
from accounts.models import OTP, User


@override_settings(SMS_ENABLED=False)
class SignupFlowTests(TestCase):
    password = secrets.token_urlsafe(12)

    def test_normalize_phone(self):
        self.assertEqual(normalize_phone("+880 1711-234567"), "01711234567")

    def test_signup_with_otp(self):
        r = self.client.post(reverse("accounts:signup"), {"name": "করিম", "phone": "01711234567"})
        self.assertRedirects(r, reverse("accounts:signup_verify"))
        otp = OTP.objects.get(phone="01711234567")
        r = self.client.post(reverse("accounts:signup_verify"),
                             {"code": otp.code, "password1": self.password, "password2": self.password})
        self.assertEqual(r.status_code, 302)
        user = User.objects.get(phone="01711234567")
        self.assertEqual(user.name, "করিম")
        self.assertEqual(int(self.client.session["_auth_user_id"]), user.pk)

    def test_wrong_code_is_rejected_and_limited(self):
        self.client.post(reverse("accounts:signup"), {"name": "X", "phone": "01711234567"})
        for _ in range(6):
            r = self.client.post(reverse("accounts:signup_verify"),
                                 {"code": "000000" if OTP.objects.get().code != "000000" else "111111",
                                  "password1": self.password, "password2": self.password})
        self.assertFalse(User.objects.exists())
        self.assertContains(r, "অনেকবার ভুল কোড")

    def test_existing_phone_cannot_signup(self):
        User.objects.create_user("01711234567", self.password, name="A")
        r = self.client.post(reverse("accounts:signup"), {"name": "B", "phone": "01711234567"})
        self.assertContains(r, "আগেই অ্যাকাউন্ট আছে")

    def test_password_reset(self):
        User.objects.create_user("01711234567", "old-" + self.password, name="A")
        self.client.post(reverse("accounts:password_reset"), {"phone": "01711234567"})
        otp = OTP.objects.get(purpose=OTP.Purpose.RESET)
        r = self.client.post(reverse("accounts:password_reset_verify"),
                             {"code": otp.code, "password1": self.password, "password2": self.password})
        self.assertRedirects(r, reverse("accounts:login"))
        self.assertTrue(self.client.login(username="01711234567", password=self.password))

    def test_otp_rate_limit(self):
        for _ in range(5):
            self.client.post(reverse("accounts:signup"), {"name": "X", "phone": "01799999999"})
        r = self.client.post(reverse("accounts:signup"), {"name": "X", "phone": "01799999999"})
        self.assertContains(r, "অনেকবার কোড চাওয়া")


class LoginPageTests(TestCase):
    password = secrets.token_urlsafe(12)

    def test_login_page_shows_brand_not_domain(self):
        r = self.client.get(reverse("accounts:login"))
        self.assertContains(r, "হোমল্যাব বিডি")
        self.assertNotContains(r, "| testserver")

    def test_logout_needs_post(self):
        User.objects.create_user("01722222222", self.password, name="Y")
        self.client.login(username="01722222222", password=self.password)
        r = self.client.get(reverse("accounts:logout"))
        self.assertEqual(r.status_code, 405)
        self.assertIn("_auth_user_id", self.client.session)  # GET-এ লগআউট হয়নি
        self.client.post(reverse("accounts:logout"))
        self.assertNotIn("_auth_user_id", self.client.session)
