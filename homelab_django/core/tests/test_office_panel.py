"""অফিস প্যানেলের চেহারা ও মেনু (/office/)। অনুমতি ও 2FA-র টেস্ট accounts/tests/test_security.py-তে।"""
import re

from django.contrib import admin
from django.contrib.auth.models import Permission
from django.test import TestCase
from django.urls import reverse

from accounts.models import User
from accounts.tests.utils import StaffClient
from catalog.models import Lab, ServiceGroup


class OfficePanelTests(TestCase):
    client_class = StaffClient

    @classmethod
    def setUpTestData(cls):
        cls.boss = User.objects.create_superuser(phone="01700000001", password="pass-12345", name="বস")
        cls.clerk = User.objects.create_user(phone="01700000002", password="pass-12345", name="ক্লার্ক",
                                             is_staff=True, role=User.Role.GENERAL_USER)
        cls.clerk.user_permissions.set(Permission.objects.filter(codename="view_lab"))
        cls.lab = Lab.objects.create(name="টেস্ট ল্যাব", code="T1")

    def test_every_list_and_add_page_opens_in_the_new_shell(self):
        self.client.force_login(self.boss)
        for model, model_admin in admin.site._registry.items():
            name = f"admin:{model._meta.app_label}_{model._meta.model_name}"
            for page in ("changelist", "add"):
                with self.subTest(model=model.__name__, page=page):
                    r = self.client.get(reverse(f"{name}_{page}"))
                    self.assertEqual(r.status_code, 200)
                    self.assertContains(r, "css/office.css")
                    self.assertContains(r, 'aria-label="অফিস মেনু"')
                    # CSP: nonce ছাড়া ইনলাইন স্ক্রিপ্ট বা onclick ব্রাউজারে চলে না
                    for tag in re.findall(r"<script[^>]*>", r.content.decode()):
                        self.assertRegex(tag, r'\ssrc=|nonce="[\w-]+"')

    def test_menu_dashboard_and_totals_follow_permissions(self):
        self.client.force_login(self.clerk)
        r = self.client.get("/office/")
        lab_list, users = reverse("admin:catalog_lab_changelist"), reverse("admin:accounts_user_changelist")
        self.assertContains(r, lab_list)
        self.assertNotContains(r, users)
        self.assertEqual([t["label"] for t in r.context["totals"]], ["catalog.Lab"])
        self.assertNotContains(r, reverse("admin:catalog_lab_add"))
        self.client.force_login(self.boss)
        r = self.client.get("/office/")
        self.assertContains(r, users)
        self.assertEqual(r.context["app_list"][0]["app_label"], "orders")

    def test_search_filter_and_status_tag(self):
        Lab.objects.create(name="বন্ধ ল্যাব", code="T2", status="deactive")
        self.client.force_login(self.boss)
        url = reverse("admin:catalog_lab_changelist")
        r = self.client.get(url, {"status__exact": "deactive"})
        self.assertContains(r, '<span class="tag status-deactive">নিষ্ক্রিয়</span>', html=True)
        self.assertContains(r, "ফিল্টার মুছুন")
        self.assertNotContains(r, "টেস্ট ল্যাব")
        self.assertContains(self.client.get(url, {"q": "নেই এমন"}), "এই খোঁজায় কিছু পাওয়া যায়নি।")

    def test_saving_still_records_who_did_it(self):
        self.client.force_login(self.boss)
        url = reverse("admin:catalog_servicegroup_add")
        self.assertNotIn("created_by", self.client.get(url).context["adminform"].form.fields)
        group = ServiceGroup(name="রক্ত")
        data = {"name": group.name, "type": group.type, "status": group.status, "created_by": self.clerk.pk}
        r = self.client.post(url, data, follow=True)
        self.assertContains(r, "যোগ হয়েছে।")
        self.assertEqual(ServiceGroup.objects.get(name="রক্ত").created_by, self.boss)

    def test_popup_has_no_menu(self):
        self.client.force_login(self.boss)
        r = self.client.get(reverse("admin:catalog_lab_add"), {"_popup": 1})
        self.assertNotContains(r, "data-panel")
