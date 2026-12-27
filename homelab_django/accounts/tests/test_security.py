"""পাসওয়ার্ড হ্যাশ, সেশন কুকি, ভুল চেষ্টার সীমা আর রোল অনুযায়ী অনুমতি।"""
import secrets
from datetime import timedelta

from django.contrib.auth.hashers import make_password
from django.contrib.auth.models import Permission
from django.test import Client, TestCase
from django.urls import URLPattern, get_resolver, reverse
from django.utils import timezone

from accounts import throttle
from accounts.models import OTP, FailedAttempt, User
from accounts.tests.utils import SentCodes, StaffClient
from orders.models import Order, OrderStatus, ProviderAssignment
from orders.workflow import add_payment, assign_provider
from staff.tests.test_staff import StaffBase

R = User.Role


class PasswordTests(TestCase):
    phone = "01711234567"

    def login(self, password, **extra):
        return self.client.post(reverse("accounts:login"), {"username": self.phone, "password": password}, **extra)

    def test_argon2_with_a_new_salt_each_time(self):
        password = secrets.token_urlsafe(12)
        a, b = (User.objects.create_user(p, password, name="A") for p in (self.phone, "01711234568"))
        self.assertTrue(a.password.startswith("argon2$argon2id$v=19$m=19456,t=2,p=1$"))
        self.assertNotEqual(a.password, b.password)
        self.assertNotIn(password, a.password)

    def test_old_hash_becomes_argon2_at_next_login(self):
        password = secrets.token_urlsafe(12)
        user = User.objects.create(phone=self.phone, name="A", password=make_password(password, hasher="pbkdf2_sha256"))
        self.assertEqual(self.login(password).status_code, 302)
        user.refresh_from_db()
        self.assertTrue(user.password.startswith("argon2$"))
        self.assertTrue(user.check_password(password))

    def test_weak_new_passwords_are_refused(self):
        from accounts.forms import OTPPasswordForm
        user = User(phone=self.phone, name="Rahim Uddin")
        for weak in ("Ab3$x", "password", "8273645518", self.phone + "a", "rahimuddin"):
            form = OTPPasswordForm({"code": "123456", "password1": weak, "password2": weak}, user=user)
            self.assertIn("password1", form.errors, weak)

    def test_login_is_blocked_after_five_mistakes_then_opens_again(self):
        password = secrets.token_urlsafe(12)
        User.objects.create_user(self.phone, password, name="A")
        for _ in range(5):
            self.login("wrong")
        self.assertContains(self.login(password), throttle.MESSAGE)
        self.assertEqual(self.login(password, REMOTE_ADDR="10.0.0.9").status_code, 302)  # অন্য জায়গা থেকে মালিক ঢুকতে পারেন
        self.client.logout()
        FailedAttempt.objects.update(created_at=timezone.now() - timedelta(minutes=16))
        self.assertEqual(self.login(password).status_code, 302)

    def test_many_addresses_do_not_get_around_the_limit(self):
        password = secrets.token_urlsafe(12)
        User.objects.create_user(self.phone, password, name="A")
        for n in range(20):
            self.login("wrong", REMOTE_ADDR=f"10.0.0.{n}")
        self.assertContains(self.login(password, REMOTE_ADDR="10.0.1.1"), throttle.MESSAGE)


class SessionTests(TestCase):
    def login(self, **extra):
        password = secrets.token_urlsafe(12)
        user = User.objects.create_user("01711234567", password, name="A", **extra)
        return user, self.client.post(reverse("accounts:login"), {"username": user.phone, "password": password})

    def test_cookie_flags(self):
        with self.settings(SESSION_COOKIE_SECURE=True, CSRF_COOKIE_SECURE=True):
            self.client.get(reverse("accounts:login"))
            _, r = self.login()
        for name in ("sessionid", "csrftoken"):
            cookie = r.cookies[name]
            self.assertTrue(cookie["httponly"] and cookie["secure"], name)
            self.assertEqual(cookie["samesite"], "Lax", name)

    def test_staff_session_is_short(self):
        self.login(is_staff=True, role=R.ADMIN)
        self.assertEqual(self.client.session.get_expiry_age(), 12 * 3600)

    def test_customer_session_is_two_weeks(self):
        self.login()
        self.assertEqual(self.client.session.get_expiry_age(), 14 * 24 * 3600)

    def test_password_change_logs_out_other_devices(self):
        user, _ = self.login()
        user.set_password(secrets.token_urlsafe(12))
        user.save()
        self.assertEqual(self.client.get(reverse("accounts:profile")).status_code, 302)


class CodeTests(SentCodes, TestCase):
    phone = "01711234567"

    def test_only_a_hash_is_stored(self):
        self.client.post(reverse("accounts:signup"), {"name": "A", "phone": self.phone})
        otp = OTP.objects.get()
        self.assertNotIn(self.sent_code(), otp.code)
        self.assertTrue(otp.matches(self.sent_code()))

    def test_limit_survives_a_new_browser(self):
        User.objects.create_user(self.phone, secrets.token_urlsafe(12), name="A")
        self.client.post(reverse("accounts:password_reset"), {"contact": self.phone})
        code, new = self.sent_code(), secrets.token_urlsafe(12)
        wrong = "111111" if code != "111111" else "222222"
        for _ in range(6):
            browser = Client()
            session = browser.session
            session["reset_contact"] = self.phone
            session.save()
            r = browser.post(reverse("accounts:password_reset_verify"),
                             {"code": wrong, "password1": new, "password2": new})
        self.assertContains(r, "অনেকবার ভুল কোড")
        self.client.post(reverse("accounts:password_reset_verify"), {"code": code, "password1": new, "password2": new})
        self.assertFalse(User.objects.get().check_password(new))  # ঠিক কোডও আর চলে না


class OwnDataTests(StaffBase):
    """একজন গ্রাহক বা সংগ্রহকারী অন্যের আইডি বসিয়ে কিছু দেখতে বা বদলাতে পারেন না।"""

    def test_customer_cannot_open_or_reorder_someone_elses_order(self):
        o = self.make_order()
        self.client.force_login(self.customer)
        self.assertEqual(self.client.get(reverse("orders:order_detail", args=[o.order_id])).status_code, 404)
        self.assertEqual(self.client.post(reverse("orders:order_again", args=[o.order_id])).status_code, 404)

    def test_collector_changes_only_own_live_job(self):
        a = assign_provider(self.make_order(), self.staff, self.provider, timezone.localdate(), "8am-10am")
        other = User.objects.create_user("01700000008", None, name="P2", role=R.PROVIDER)
        url = reverse("staff:assignment_update", args=[a.pk])
        self.client.force_login(other)
        self.assertEqual(self.client.post(url, {"action": "complete"}).status_code, 403)
        self.client.force_login(self.provider)
        ProviderAssignment.objects.update(status=ProviderAssignment.Status.CANCELED)
        self.client.post(url, {"action": "confirm"})
        a.refresh_from_db()
        self.assertEqual(a.status, ProviderAssignment.Status.CANCELED)

    def test_order_ids_cannot_be_guessed_with_a_known_phone(self):
        o = self.make_order()
        url = reverse("orders:track")
        for n in range(5):
            Client().post(url, {"order_id": str(int(o.order_id) + n + 1), "contact_no": o.contact_no})
        r = self.client.post(url, {"order_id": o.order_id, "contact_no": o.contact_no})
        self.assertContains(r, throttle.MESSAGE)


def back_office_urls():
    """/staff/ ও /office/-এর সব ঠিকানা, urls.py থেকে নিজে খুঁজে নেয়; নতুন পেজ যোগ হলেও এই টেস্টে পড়ে।"""
    def walk(patterns, prefix):
        for p in patterns:
            if isinstance(p, URLPattern):
                yield prefix + str(p.pattern)
            else:
                yield from walk(p.url_patterns, prefix + str(p.pattern))

    fill = {"<int:pk>": "1", "<str:order_id>": "1", "<slug:slug>": "orders", "<path:object_id>": "1", "<id>": "1",
            "<int:content_type_id>": "1", "<path:url>": "x", "<path:extra_context>": "x"}
    for route in walk(get_resolver().url_patterns, ""):
        if not route.startswith(("staff/", "office/")) or "^" in route or "(" in route:
            continue  # অফিস প্যানেলের "বাকি সব" প্যাটার্ন (regex) বাদ
        for k, v in fill.items():
            route = route.replace(k, v)
        assert "<" not in route, route
        yield "/" + route


class DoorTests(StaffBase):
    client_class = Client  # আসল অবস্থা: লগইন করলেই 2FA হয়ে যায় না

    def statuses(self, method="get"):
        return {u: getattr(self.client, method)(u) for u in back_office_urls()
                if u not in ("/office/logout/", "/office/jsi18n/")}

    def test_every_back_office_url_is_closed(self):
        self.assertGreater(len(list(back_office_urls())), 100)
        no_2fa = User.objects.create_superuser("01700000099", None, name="Boss")
        open_to_collector = {reverse("staff:" + n) for n in ("my_collections", "notifications", "notifications_poll")}
        for who in (None, self.customer, self.provider, no_2fa):
            self.client.logout()
            if who:
                self.client.force_login(who)
            for method in ("get", "post"):
                for url, r in self.statuses(method).items():
                    if who == self.provider and (url in open_to_collector or "/collections/1/" in url):
                        continue
                    with self.subTest(who=str(who), url=url, method=method):
                        self.assertIn(r.status_code, (302, 403))
                        if r.status_code == 302:
                            target = "/accounts/2fa/" if who == no_2fa else "/accounts/login/"
                            self.assertTrue(r.url.startswith((target, "/office/login/")), r.url)


class RoleTests(StaffBase):
    """রোলের ছক। accounts/permissions.py বদলালে এটিও ইচ্ছা করে বদলাতে হবে।"""

    WORK = {R.SUPER_ADMIN, R.ADMIN, R.ACCOUNT_ADMIN, R.RENT_COLLECTOR, R.GENERAL_USER}
    MONEY = WORK - {R.GENERAL_USER}
    REPORT = MONEY | {R.REPORT_PROCESSOR}
    VIEW = WORK | REPORT
    FINANCE = MONEY - {R.RENT_COLLECTOR}

    def as_role(self, role):
        user, _ = User.objects.get_or_create(phone="01700000050", defaults={"name": "S", "is_staff": True})
        User.objects.filter(pk=user.pk).update(role=role)
        user.refresh_from_db()
        self.client = StaffClient()
        self.client.force_login(user)

    def check(self, allowed, call):
        for role in R:
            self.as_role(role)
            with self.subTest(role=role):
                self.assertEqual(call().status_code != 403, role in allowed)

    def test_pages(self):
        o = self.make_order()
        for allowed, name, args in [
            (self.VIEW, "staff:dashboard", []), (self.VIEW, "staff:order_list", []),
            (self.VIEW, "staff:order_search", []), (self.VIEW, "staff:order_detail", [o.order_id]),
            (self.VIEW, "staff:order_peek", [o.order_id]), (self.VIEW, "staff:order_invoice", [o.order_id]),
            (self.VIEW, "staff:reports", []), (self.VIEW, "staff:prescriptions", []),
            (self.WORK, "staff:order_create", []), (self.WORK, "staff:customer_lookup", []),
            (self.WORK, "staff:assignments", []), (self.FINANCE, "finance:lab_bills", []),
            (self.FINANCE, "finance:expenses", []), (self.FINANCE | {R.HR_ADMIN}, "hr:salaries", []),
            ({R.SUPER_ADMIN, R.ADMIN}, "marketing:sms", []),
        ]:
            self.check(allowed, lambda: self.client.get(reverse(name, args=args)))

    def test_actions_on_an_order(self):
        o = self.make_order()
        url = reverse("staff:order_detail", args=[o.order_id])
        for allowed, action in [(self.WORK, "status"), (self.WORK, "assign"), (self.MONEY, "payment"),
                                (self.MONEY, "refund"), (self.MONEY, "cancel"), (self.REPORT, "report"),
                                (self.REPORT, "dispatch"), (self.REPORT, "report_delete")]:
            self.check(allowed, lambda: self.client.post(url, {"action": action}))
        self.check(self.WORK, lambda: self.client.post(reverse("staff:order_move", args=[o.order_id]), {}))
        self.check(self.FINANCE, lambda: self.client.post(reverse("staff:assignments"), {"action": "pay"}))

    def test_refused_refund_changes_nothing(self):
        o = self.make_order()
        add_payment(o, self.staff, 600, "cash")
        self.as_role(R.GENERAL_USER)
        self.client.post(reverse("staff:order_detail", args=[o.order_id]),
                         {"action": "refund", "refund-amount": "600", "refund-method": "cash"})
        self.client.post(reverse("staff:order_detail", args=[o.order_id]), {"action": "cancel", "cancel-reason": "x"})
        o.refresh_from_db()
        self.assertEqual((o.refund_amount, o.status), (0, OrderStatus.PENDING))

    def test_income_and_margin_are_only_for_finance(self):
        o = self.make_order()
        for role, seen in ((R.ACCOUNT_ADMIN, True), (R.GENERAL_USER, False), (R.REPORT_PROCESSOR, False)):
            self.as_role(role)
            r = self.client.get(reverse("staff:dashboard"))
            self.assertEqual("series" in r.context, seen)
            self.assertEqual("due_total" in r.context["stats"], seen)
            r = self.client.get(reverse("staff:order_detail", args=[o.order_id]))
            self.assertEqual("B2B" in r.content.decode(), seen)

    def test_hr_does_not_see_patients(self):
        o = self.make_order()
        self.as_role(R.HR_ADMIN)
        self.assertEqual(self.client.get(reverse("orders:order_detail", args=[o.order_id])).status_code, 404)
        self.assertRedirects(self.client.get(reverse("staff:home")), reverse("hr:employees"))
        self.assertEqual(self.client.get(reverse("staff:notifications_poll")).json()["todo"], {})


class OfficeUserAdminTests(StaffBase):
    """"ব্যবহারকারী বদলাতে পারেন" অনুমতি পাওয়া স্টাফ নিজেকে সুপারইউজার বানাতে পারেন না।"""

    def setUp(self):
        self.editor = User.objects.create_user("01700000060", None, name="Editor", is_staff=True, role=R.GENERAL_USER)
        self.editor.user_permissions.set(Permission.objects.filter(content_type__app_label="accounts"))
        self.client.force_login(self.editor)

    def url(self, user, page="change"):
        return reverse("admin:accounts_user_" + page, args=[user.pk])

    def test_cannot_raise_own_or_other_rights(self):
        for user in (self.editor, self.staff):
            self.assertEqual(self.client.post(self.url(user), {"is_superuser": "on"}).status_code, 403)
            self.assertEqual(self.client.get(reverse("admin:auth_user_password_change", args=[user.pk])).status_code, 403)
        page = self.client.get(self.url(self.customer))
        self.assertFalse({"role", "is_staff", "is_superuser", "groups", "user_permissions"}
                         & set(page.context["adminform"].form.fields))
        data = {"phone": self.customer.phone, "name": "নতুন নাম", "status": "active", "is_staff": "on",
                "is_superuser": "on", "role": "super_admin", "date_joined_0": "2026-12-01", "date_joined_1": "10:00:00"}
        self.assertEqual(self.client.post(self.url(self.customer), data).status_code, 302)
        self.customer.refresh_from_db()
        self.assertEqual((self.customer.name, self.customer.is_staff, self.customer.is_superuser, self.customer.role),
                         ("নতুন নাম", False, False, R.PATIENT))

    def test_2fa_reset_and_secrets(self):
        data = {"action": "reset_two_factor", "_selected_action": [self.staff.pk]}
        self.client.force_login(self.staff)  # ডিভাইস তৈরি হয়
        self.client.force_login(self.editor)
        self.client.post(reverse("admin:accounts_user_changelist"), data)
        self.assertTrue(self.staff.totpdevice_set.exists())
        self.client.force_login(User.objects.create_superuser("01700000061", None, name="Boss"))
        self.client.post(reverse("admin:accounts_user_changelist"), data)
        self.assertFalse(self.staff.totpdevice_set.exists())
        self.assertEqual(self.client.get("/office/otp_totp/totpdevice/").status_code, 404)
