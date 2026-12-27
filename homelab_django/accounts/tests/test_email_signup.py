import re
import secrets

from django.core import mail
from django.test import TestCase, override_settings
from django.urls import reverse

from accounts.models import OTP, User
from marketing.services import customer_numbers

EMAIL = "karim@example.com"
SIGNUP = "accounts:signup"


@override_settings(EMAIL_ENABLED=True, SMS_ENABLED=False)
class EmailSignupTests(TestCase):
    password = secrets.token_urlsafe(12)

    def start(self, email=EMAIL, query="?by=email"):
        return self.client.post(reverse(SIGNUP) + query, {"name": "করিম", "email": email})

    def code(self):
        return re.search(r"\b\d{6}\b", mail.outbox[-1].body).group()

    def finish(self, name="accounts:signup_verify"):
        return self.client.post(reverse(name), {
            "code": self.code(), "password1": self.password, "password2": self.password})

    def signup(self):
        self.start()
        self.finish()
        return User.objects.get()

    def test_signup_with_email_code(self):
        self.assertRedirects(self.start("Karim@Example.com"), reverse("accounts:signup_verify"))
        self.assertContains(self.client.get(reverse("accounts:signup_verify")), EMAIL)
        self.finish()
        user = User.objects.get()
        self.assertEqual((user.phone, user.login_email, user.email, user.name), (None, EMAIL, EMAIL, "করিম"))
        self.assertEqual(int(self.client.session["_auth_user_id"]), user.pk)
        self.assertContains(self.client.get(reverse("accounts:profile")), "লগইনের ইমেইল")

    def test_two_email_accounts_can_have_no_phone(self):
        self.signup()
        self.client.logout()
        self.start("rahim@example.com")
        self.finish()
        self.assertEqual(User.objects.filter(phone=None).count(), 2)

    def test_mail_has_code_logo_and_plain_text(self):
        self.start()
        m = mail.outbox[0]
        self.assertEqual(m.to, [EMAIL])
        self.assertIn(self.code(), m.subject)
        self.assertIn(self.code(), m.alternatives[0][0])
        self.assertIn("cid:email-logo", m.alternatives[0][0])
        raw = m.message().as_string()
        self.assertIn("multipart/related", raw)
        self.assertIn("Content-ID: <email-logo>", raw)
        self.assertNotIn(self.code(), OTP.objects.get().code)

    def test_login_and_reset_with_email(self):
        self.signup()
        self.client.logout()
        r = self.client.post(reverse("accounts:login"), {"username": "KARIM@example.com", "password": self.password})
        self.assertEqual(r.status_code, 302)
        self.client.logout()
        self.password = secrets.token_urlsafe(12)
        self.client.post(reverse("accounts:password_reset"), {"contact": EMAIL})
        self.assertIn("পাসওয়ার্ড বদলানোর কোড", mail.outbox[-1].body)
        self.assertRedirects(self.finish("accounts:password_reset_verify"), reverse("accounts:login"))
        self.assertTrue(self.client.login(username=EMAIL, password=self.password))

    def test_profile_email_is_not_a_login(self):
        """প্রোফাইলের ইমেইল যাচাই করা নয়, তাই তা দিয়ে লগইন বা রিসেট হয় না।"""
        User.objects.create_user("01711234567", self.password, name="A", email=EMAIL)
        self.assertFalse(self.client.login(username=EMAIL, password=self.password))
        self.client.post(reverse("accounts:password_reset"), {"contact": EMAIL})
        self.assertEqual(mail.outbox, [])

    def test_used_or_wrong_email(self):
        self.signup()
        self.client.logout()
        self.assertContains(self.start(), "এই ইমেইলে আগেই অ্যাকাউন্ট আছে")
        self.assertContains(self.start("karim"), "সঠিক ইমেইল দিন")

    def test_long_email_login_is_throttled(self):
        long = "a" * 60 + "@" + "b" * 60 + ".example.com"
        for _ in range(6):
            r = self.client.post(reverse("accounts:login"), {"username": long, "password": "x"})
        self.assertContains(r, "অনেকবার ভুল তথ্য")

    def test_email_accounts_are_left_out_of_sms(self):
        self.signup()
        User.objects.create_user("01711234567", self.password, name="A")
        self.assertEqual(customer_numbers("accounts"), ["01711234567"])

    @override_settings(EMAIL_HOST="127.0.0.1", EMAIL_PORT=1,
                       EMAIL_BACKEND="django.core.mail.backends.smtp.EmailBackend")
    def test_mail_failure_is_told(self):
        self.assertContains(self.start(), "মেইল পাঠানো যায়নি")

    @override_settings(EMAIL_ENABLED=False)
    def test_hidden_until_mail_is_set_up(self):
        r = self.client.get(reverse(SIGNUP) + "?by=email")
        self.assertNotContains(r, "data-by")
        self.assertContains(r, 'name="phone"')
        self.assertContains(self.client.get(reverse("accounts:login")), 'inputmode="tel"')

    def test_both_options_keep_next(self):
        r = self.client.get(reverse(SIGNUP) + "?next=/checkout/")
        self.assertContains(r, "?by=email&amp;next=/checkout/")
        self.assertContains(r, 'aria-current="true">মোবাইল নম্বর')
