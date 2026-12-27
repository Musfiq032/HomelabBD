import secrets
from decimal import Decimal

from django.test import SimpleTestCase, TestCase, override_settings

from accounts.models import User
from accounts.tests.utils import StaffClient
from catalog.models import Lab, LabPrice, Service
from core.templatetags.brand import taka


class GoLiveTests(TestCase):
    client_class = StaffClient

    @classmethod
    def setUpTestData(cls):
        lab = Lab.objects.create(code="A", name="Lab A")
        cls.cbc = Service.objects.create(code=1, name="CBC")
        LabPrice.objects.create(service=cls.cbc, lab=lab, price=400, b2b_price=200)

    def test_robots_and_sitemap(self):
        r = self.client.get("/robots.txt")
        self.assertContains(r, "Disallow: /staff/")
        self.assertContains(r, "Sitemap: http://testserver/sitemap.xml")
        s = self.client.get("/sitemap.xml")
        self.assertEqual(s.status_code, 200)
        self.assertContains(s, self.cbc.get_absolute_url())
        self.assertNotContains(s, "/staff/")

    @override_settings(DEBUG=False)
    def test_branded_404(self):
        r = self.client.get("/no-such-page/")
        self.assertEqual(r.status_code, 404)
        self.assertContains(r, "পেজটি পাওয়া যায়নি", status_code=404)

    def test_branded_403(self):
        u = User.objects.create_user("01700000001", secrets.token_urlsafe(12), name="P", is_staff=True)
        self.client.force_login(u)
        r = self.client.get("/staff/finance/reports/")
        self.assertContains(r, "অনুমতি আপনার নেই", status_code=403)

    def test_500_template_renders_without_context(self):
        from django.template.loader import get_template
        html = get_template("500.html").render({})
        self.assertIn("সাময়িক একটি সমস্যা", html)


class TakaTests(SimpleTestCase):
    def test_indian_grouping(self):
        for value, text in ((0, "0"), (500, "500"), (Decimal("1000.00"), "1,000"), (115450, "1,15,450"),
                            (12345678, "1,23,45,678"), (-2500, "-2,500"), (None, "")):
            self.assertEqual(taka(value), text)
