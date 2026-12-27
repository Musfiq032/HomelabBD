"""উল্টাপাল্টা ইনপুট, XSS, অন্য সাইটে পাঠানো, ফাইল, বারবার চেষ্টার সীমা আর এরর পেজ।"""
import csv
import io
import json
import os
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from unittest import mock

import requests
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.files.base import ContentFile
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, RequestFactory, SimpleTestCase, TestCase, override_settings
from django.urls import reverse
from django.utils import timezone

from accounts import throttle
from accounts.models import OTP, FailedAttempt, User
from accounts.tests.utils import SentCodes
from core.http import clean_id, client_ip, safe_url
from core.sms import send_sms
from core.uploads import validate_upload
from orders.models import Coupon, Order, Prescription
from orders.workflow import assign_provider
from reports.models import Report
from staff.tests.test_staff import StaffBase

EVIL = "<script>alert(1)</script>"
BAD = ["abc", "²", "-1", "9" * 18, "' OR 1=1 --", EVIL, "a\x00b", "1e400", "ক" * 400]
IP = {"REMOTE_ADDR": "8.8.8.8"}


class BadInputTests(StaffBase):
    """ভুল মান দিলে সাইট ভাঙবে না (500 নয়), আর কোনো তথ্য বদলাবে না।"""

    def setUp(self):
        super().setUp()
        self.order = self.make_order()
        assign_provider(self.order, self.staff, self.provider, timezone.localdate(), "8am-10am", 100)
        self.boss = User.objects.create_superuser("01700000099", None, name="Boss")

    def test_junk_never_breaks_a_page(self):
        cases = [("get", u, k) for u, k in [
            ("/diagnostic/", "q"), ("/diagnostic/", "price"), ("/diagnostic/", "page"), ("/diagnostic/suggest/", "q"),
            ("/package/", "lab"), ("/track/", "contact_no"), ("/track/", "order_id"), ("/staff/orders/", "q"),
            ("/staff/orders/", "date"), ("/staff/orders/search/", "q"), ("/staff/orders/customer/", "phone"),
            ("/staff/collections/", "provider"), ("/staff/notifications/poll/", "since"), ("/staff/reports/", "tab"),
            ("/staff/hr/employees/", "department"), ("/staff/hr/salaries/", "year"), ("/staff/finance/lab-bills/", "lab"),
            ("/staff/finance/expenses/", "start"), ("/staff/finance/reports/orders/", "start")]]
        cases += [("post", u, k) for u, k in [
            (f"/cart/add/{self.cbc.pk}/", "lab"), (f"/cart/add/{self.cbc.pk}/", "back"), ("/cart/lab/", "lab"),
            ("/cart/coupon/", "code"), ("/accounts/login/", "username"), ("/accounts/signup/", "phone"),
            ("/staff/prescriptions/", "id"), ("/staff/collections/1/update/", "next"), ("/staff/marketing/sms/drafts/", "id"),
            ("/staff/finance/lab-bills/", "order"), ("/staff/finance/commissions/", "id"),
            ("/staff/finance/expenses/", "id"), ("/staff/hr/salaries/", "employee"), ("/staff/hr/salaries/", "salary"),
            ("/staff/orders/new/", "lab"), (f"/staff/orders/{self.order.order_id}/", "payment-amount"),
            (f"/staff/orders/{self.order.order_id}/", "report")]]
        extra = {"id": [{"action": "delete"}, {"action": "undo"}], "salary": [{"action": "due", "method": "cash"}],
                 "employee": [{"method": "cash"}], "payment-amount": [{"action": "payment", "payment-method": "cash"}],
                 "report": [{"action": "report_delete"}]}
        self.client.force_login(self.boss)
        self.client.raise_request_exception = False
        for method, url, key in cases:
            for bad in BAD:
                for more in extra.get(key, [{}]):
                    with self.subTest(method=method, url=url, key=key, bad=bad[:20]):
                        r = getattr(self.client, method)(url, {key: bad, **more})
                        self.assertLess(r.status_code, 500)
                        self.assertNotIn(EVIL, r.content.decode() if not r.streaming else "")
        self.order.refresh_from_db()
        self.assertEqual((self.order.received_amount, self.order.payments.count()), (0, 0))

    def test_extreme_dates_fall_back_to_this_month(self):
        self.client.force_login(self.boss)
        for start, end in (("0001-01-01", "2026-01-01"), ("2026-01-01", "9999-12-31")):
            r = self.client.get("/staff/finance/reports/orders/", {"start": start, "end": end})
            self.assertEqual((r.status_code, r.context["start"]), (200, timezone.localdate().replace(day=1)))

    def test_sql_in_search_finds_nothing(self):
        self.client.force_login(self.boss)
        for q in ("' OR '1'='1", "\" OR 1=1 --", "%' OR 1=1 #", "1); DROP TABLE orders_order; --"):
            self.assertEqual(self.client.get("/staff/orders/search/", {"q": q}).json()["results"], [])
        self.assertEqual(len(self.client.get("/staff/orders/search/", {"q": self.order.order_id}).json()["results"]), 1)

    def test_clean_id(self):
        self.assertEqual([clean_id(v) for v in ("12", 12, "²", "-1", "9" * 19, "", None, "১২")],
                         [12, 12, None, None, None, None, None, None])


class BrowserSideTests(StaffBase):
    def test_patient_text_is_escaped_everywhere(self):
        name = f'{EVIL}"onmouseover="alert(1)'
        o = self.make_order()
        Order.objects.filter(pk=o.pk).update(patient_name=name, address=name, note=name, customer=self.customer)
        Prescription.objects.create(name=EVIL, contact_no="01711111111")
        pages = [reverse("orders:order_detail", args=[o.order_id]), reverse("orders:my_orders"), reverse("orders:track")]
        self.client.force_login(self.customer)
        for url in pages:
            self.assertNotContains(self.client.get(url), EVIL, msg_prefix=url)
        self.client.force_login(User.objects.create_superuser("01700000099", None, name="Boss"))
        for url in ("/staff/", "/staff/orders/", "/staff/orders/?view=board", "/staff/prescriptions/", "/staff/reports/",
                    f"/staff/orders/{o.order_id}/", f"/staff/orders/{o.order_id}/peek/", f"/staff/orders/{o.order_id}/invoice/",
                    "/staff/finance/reports/orders/", "/office/orders/order/", f"/office/orders/order/{o.pk}/change/"):
            r = self.client.get(url)
            self.assertNotContains(r, EVIL, msg_prefix=url)
            self.assertNotContains(r, '"onmouseover="', msg_prefix=url)

    def test_policy_allows_only_our_scripts(self):
        for url in ("/", "/accounts/login/", "/no-such-page/"):
            r = self.client.get(url)
            policy = r["Content-Security-Policy"]
            nonce = re.search(r"script-src 'self' 'nonce-([\w-]{20,})';", policy).group(1)
            self.assertContains(r, f'<script nonce="{nonce}">', status_code=r.status_code)
        self.assertNotEqual(self.client.get("/")["Content-Security-Policy"], policy)
        self.assertNotIn("unsafe-eval", policy)

    def test_templates_have_no_code_the_policy_blocks(self):
        for path in (settings.BASE_DIR / "templates").rglob("*.html"):
            html = path.read_text(encoding="utf-8")
            self.assertIsNone(re.search(r"""\son[a-z]+=["']|javascript:""", html), path)
            for tag in re.findall(r"<script[^>]*>", html):
                self.assertTrue("src=" in tag or "nonce=" in tag, path)

    def test_print_buttons_have_their_script(self):
        o = self.make_order()
        self.client.force_login(self.staff)
        for url in (f"/staff/orders/{o.order_id}/invoice/", "/staff/finance/reports/orders/"):
            r = self.client.get(url)
            self.assertContains(r, "data-print")
            self.assertContains(r, "js/print.js")

    def test_forms_need_the_csrf_token(self):
        strict = Client(enforce_csrf_checks=True)
        r = strict.post(reverse("accounts:login"), {"username": "01700000003", "password": self.password})
        self.assertContains(r, "ফর্মটি জমা হয়নি", status_code=403)
        strict.force_login(self.customer)
        for url in ("/accounts/profile/", f"/cart/add/{self.cbc.pk}/", "/accounts/logout/"):
            self.assertEqual(strict.post(url, {"name": "X"}).status_code, 403, url)
        strict.get(reverse("accounts:login"))

    def test_no_redirect_to_other_sites(self):
        for bad in ("https://evil.example/x", "//evil.example", "/\\evil.example", "javascript:alert(1)", "abc"):
            r = self.client.post(f"/cart/add/{self.cbc.pk}/", {"back": bad})
            self.assertRedirects(r, self.cbc.get_absolute_url(), msg_prefix=bad)
        request = RequestFactory().get("/")
        self.assertEqual(safe_url(request, "/cart/?a=1", "/"), "/cart/?a=1")

    def test_excel_does_not_run_patient_names(self):
        o = self.make_order()
        Order.objects.filter(pk=o.pk).update(patient_name='=HYPERLINK("http://evil.example","x")')
        self.client.force_login(self.staff)
        r = self.client.get("/staff/finance/reports/orders/", {"format": "csv"})
        cells = [c for row in csv.reader(io.StringIO(r.content.decode("utf-8-sig"))) for c in row]
        self.assertIn('\'=HYPERLINK("http://evil.example","x")', cells)
        self.assertFalse([c for c in cells if c.startswith("=")])


class UploadTests(StaffBase):
    def setUp(self):
        super().setUp()
        tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, tmp, ignore_errors=True)
        override = override_settings(PRIVATE_MEDIA_ROOT=tmp)
        override.enable()
        self.addCleanup(override.disable)

    def test_content_must_match_the_name(self):
        good = [("a.jpg", b"\xff\xd8\xff\xe0"), ("a.PNG", b"\x89PNG\r\n\x1a\n"), ("a.webp", b"RIFF1234WEBPVP8 "),
                ("a.jpg", b"\x89PNG\r\n\x1a\n"), ("a.pdf", b"%PDF-1.7")]
        for name, data in good:
            validate_upload(SimpleUploadedFile(name, data))
        for name, data in [("a.jpg", b"<html><script>"), ("a.pdf", b"\xff\xd8\xff"), ("a.jpg", b"%PDF-1.7"), ("a.png", b"MZ")]:
            with self.assertRaises(ValidationError, msg=name):
                validate_upload(SimpleUploadedFile(name, data))

    def test_fake_prescription_is_refused(self):
        for name in ("rx.jpg", "rx.html", "rx.php"):
            self.client.post(reverse("orders:upload_prescription"), {
                "name": "K", "contact_no": "01733333333", "image": SimpleUploadedFile(name, EVIL.encode())})
        self.assertFalse(Prescription.objects.exists())

    def test_html_file_is_downloaded_not_shown(self):
        """অফিস প্যানেল থেকে ভুল ধরনের ফাইল ঢুকলেও ব্রাউজারে চলে না।"""
        o = self.make_order()
        report = Report.objects.create(order=o, file=ContentFile(EVIL.encode(), name="x.html"))
        self.client.force_login(self.staff)
        r = self.client.get(reverse("reports:file", args=[report.pk]))
        self.assertEqual((r["Content-Type"], r["X-Content-Type-Options"]), ("application/octet-stream", "nosniff"))
        self.assertTrue(r["Content-Disposition"].startswith("attachment"))
        r.close()


class LimitTests(SentCodes, StaffBase):
    def test_one_place_cannot_ask_codes_for_many_numbers(self):
        url = reverse("accounts:signup")
        for i in range(22):
            r = self.client.post(url, {"name": "A", "phone": f"018{i:08d}"}, **IP)
        self.assertEqual((self.sms.call_count, OTP.objects.count()), (20, 20))
        self.assertContains(r, "এক ঘণ্টা পরে")
        r = self.client.post(url, {"name": "A", "phone": "01899999999"}, REMOTE_ADDR="9.9.9.9")
        self.assertEqual(r.status_code, 302)  # অন্য জায়গার মানুষ আটকায় না

    def test_one_number_gets_five_codes_an_hour(self):
        for i in range(7):
            self.client.post(reverse("accounts:password_reset"), {"contact": self.customer.phone}, REMOTE_ADDR=f"8.8.8.{i}")
        self.assertEqual(self.sms.call_count, 5)

    def test_guessing_which_numbers_have_accounts(self):
        for i in range(61):
            r = self.client.post(reverse("accounts:password_reset"), {"contact": f"018{i:08d}"}, **IP)
        self.assertContains(r, "অনেকবার চেষ্টা")
        self.assertNotContains(r, "পাওয়া যায়নি")

    def test_same_password_on_many_accounts(self):
        here, away = "8.8.8.8", "9.9.9.9"
        login = lambda user, password, ip: self.client.post(
            reverse("accounts:login"), {"username": user, "password": password}, REMOTE_ADDR=ip)
        FailedAttempt.objects.bulk_create([FailedAttempt(key=f"login:ip:{here}") for _ in range(49)])
        login("01812345678", secrets.token_urlsafe(12), here)
        self.assertContains(login(self.customer.phone, self.password, here), throttle.MESSAGE)
        self.assertEqual(login(self.customer.phone, self.password, away).status_code, 302)

    def test_old_password_guesses_in_profile(self):
        self.client.force_login(self.customer)
        new = secrets.token_urlsafe(12)
        post = lambda old: self.client.post(reverse("accounts:profile"), {
            "form": "password", "old_password": old, "password1": new, "password2": new})
        for _ in range(5):
            post("wrong")
        self.assertContains(post(self.password), throttle.MESSAGE)
        self.customer.refresh_from_db()
        self.assertTrue(self.customer.check_password(self.password))

    def test_coupon_guesses(self):
        Coupon.objects.create(code="SAVE", is_active=True, value=10)
        self.client.post(f"/cart/add/{self.cbc.pk}/", **IP)
        post = lambda code: self.client.post(reverse("orders:cart_coupon"), {"code": code}, **IP)
        for i in range(20):
            post(f"X{i}")
        post("SAVE")
        self.assertIsNone(self.client.session["cart"]["coupon"])
        FailedAttempt.objects.all().delete()
        post("SAVE")
        self.assertEqual(self.client.session["cart"]["coupon"], "SAVE")

    def test_prescription_flood(self):
        with tempfile.TemporaryDirectory() as tmp, self.settings(PRIVATE_MEDIA_ROOT=tmp):
            for _ in range(21):
                self.client.post(reverse("orders:upload_prescription"), {
                    "name": "K", "contact_no": "01733333333", "image": SimpleUploadedFile("a.jpg", b"\xff\xd8\xff")}, **IP)
        self.assertEqual(Prescription.objects.count(), 20)

    def test_ip_cannot_be_faked(self):
        ip = lambda addr, fwd="": client_ip(RequestFactory().get("/", REMOTE_ADDR=addr, HTTP_X_FORWARDED_FOR=fwd))
        self.assertEqual(ip("8.8.8.8", "1.1.1.1"), "8.8.8.8")  # বানানো হেডার কাজে লাগে না
        self.assertEqual(ip("127.0.0.1", "1.1.1.1, 8.8.8.8"), "8.8.8.8")  # একই সার্ভারের প্রক্সি শেষেরটি বসায়
        self.assertEqual((ip("127.0.0.1"), ip("127.0.0.1", "x"), ip("")), ("", "", ""))


class ErrorTests(StaffBase):
    def test_crash_shows_a_plain_page_and_goes_to_the_log(self):
        hidden = "secret-table-name"
        self.client.raise_request_exception = False
        with mock.patch("core.views.faq_groups", side_effect=RuntimeError(hidden)), \
                self.assertLogs("django.request", "ERROR") as logs:
            r = self.client.get(reverse("core:faq"))
        self.assertContains(r, "সাময়িক একটি সমস্যা", status_code=500)
        for word in (hidden, "Traceback", "RuntimeError", "homelab_django"):
            self.assertNotContains(r, word, status_code=500)
        self.assertIn(hidden, "".join(logs.output))

    def test_wrong_host_gets_a_plain_page(self):
        r = self.client.get("/", HTTP_HOST="evil.example")
        self.assertContains(r, "অনুরোধটি বোঝা যায়নি", status_code=400)

    @override_settings(SMS_ENABLED=True, BULK_SMS_API_KEY="my-api-key")
    def test_sms_error_keeps_key_and_code_out_of_the_log(self):
        error = requests.ConnectionError("http://x/?api_key=my-api-key&message=code: 123456")
        with mock.patch("core.sms.requests.get", side_effect=error), self.assertLogs("core.sms") as logs:
            self.assertFalse(send_sms("01711111111", "code: 123456"))
        text = "".join(logs.output) + "".join(r.exc_text or "" for r in logs.records)
        self.assertNotIn("my-api-key", text)
        self.assertNotIn("123456", text)


class DebugTests(SimpleTestCase):
    def debug(self, **env):
        with tempfile.TemporaryDirectory() as logs:
            out = subprocess.run([sys.executable, "-c", "from homelab import settings; print(settings.DEBUG)"],
                                 cwd=str(Path(settings.BASE_DIR)), stdout=subprocess.PIPE, check=True,
                                 env={**os.environ, "SECRET_KEY": "x" * 50, "LOG_DIR": logs, **env})
        return json.loads(out.stdout.decode().strip().lower())

    def test_debug_cannot_be_on_for_a_real_domain(self):
        self.assertFalse(self.debug(DEBUG="True", ALLOWED_HOSTS="example.com"))
        self.assertFalse(self.debug(DEBUG="True", ALLOWED_HOSTS="localhost,example.com"))
        self.assertTrue(self.debug(DEBUG="True", ALLOWED_HOSTS="localhost"))
        self.assertFalse(self.debug(DEBUG="False", ALLOWED_HOSTS="localhost"))
