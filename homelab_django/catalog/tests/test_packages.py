from datetime import timedelta

from django.test import TestCase
from django.urls import reverse
from django.utils import timezone

from accounts.models import User
from catalog.models import Lab, LabPrice, Package, Service, ServiceGroup


class PackagePageTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        heart, fever = ServiceGroup.objects.create(name="Heart"), ServiceGroup.objects.create(name="Fever group")
        kind = ServiceGroup.Type.PACKAGE
        cls.checkup = ServiceGroup.objects.create(name="Health Checkup", type=kind)
        cls.fever = ServiceGroup.objects.create(name="Fever Checkup", type=kind)
        cls.empty = ServiceGroup.objects.create(name="Covid checkup", type=kind)
        cls.a, cls.b = Lab.objects.create(code="A", name="Lab A"), Lab.objects.create(code="B", name="Lab B")
        make = lambda n, name, group, sample, days, desc="": Service.objects.create(
            code=n, name=name, group=group, sample_type=sample, report_days=days, description=desc)
        cls.lipid = make(1, "Lipid Profile", heart, "Serum", 3)
        cls.cbc = make(2, "CBC", heart, "EDTA Blood", 1, "What It Tests: Blood cells.\nWhy It's Done: Infection.")
        cls.dengue = make(3, "Dengue NS1", fever, "Serum", 1)
        for lab in (cls.a, cls.b):
            for s, price in ((cls.lipid, 1600), (cls.cbc, 400), (cls.dengue, 500)):
                LabPrice.objects.create(service=s, lab=lab, price=price, b2b_price=98765)
        cls.big = Package.objects.create(name="Full body", category=cls.checkup, lab=cls.a, discount_percentage=25, book_count=5)
        cls.big.services.set([cls.lipid, cls.cbc])
        cls.small = Package.objects.create(name="Fever pack", category=cls.fever, lab=cls.b, discount_percentage=0)
        cls.small.services.set([cls.cbc, cls.dengue])

    def names(self, **params):
        return [p.name for p in self.client.get(reverse("catalog:package_list"), params).context["packages"]]

    def test_filters_search_and_sorting(self):
        self.assertEqual(self.names(), ["Full body", "Fever pack"])  # জনপ্রিয় আগে
        self.assertEqual(self.names(category=self.fever.pk), ["Fever pack"])
        self.assertEqual(self.names(lab=self.a.pk), ["Full body"])
        self.assertEqual(self.names(price="1000"), ["Fever pack"])  # 400 + 500
        self.assertEqual(self.names(price="3000"), ["Full body"])  # 2000 থেকে 25% ছাড়
        self.assertEqual(self.names(topic=self.dengue.group_id), ["Fever pack"])
        self.assertEqual(self.names(q="ডেঙ্গু"), ["Fever pack"])
        self.assertEqual(self.names(q="CBC", sort="price"), ["Fever pack", "Full body"])
        self.assertEqual(self.names(category=self.fever.pk, lab=self.a.pk), [])
        self.assertEqual(len(self.names(category="junk", sort="junk", price="7")), 2)

    def test_list_context(self):
        r = self.client.get(reverse("catalog:package_list"), {"lab": self.a.pk})
        # খালি ধরন দেখায় না; সংখ্যা বাকি ফিল্টার মেনে গোনা
        self.assertEqual({o["label"]: o["n"] for o in r.context["facets"]["category"]},
                         {"Health Checkup": 1, "Fever Checkup": 0})
        self.assertEqual(len(r.context["compare"]), 2)  # তুলনায় সব প্যাকেজ থাকে
        self.assertNotContains(r, "98765")

    def test_detail(self):
        r = self.client.get(self.big.get_absolute_url())
        self.assertEqual(r.context["total"], 1750)  # 1500 + 200 + 50
        self.assertEqual((r.context["package"].saving, r.context["package"].days), (500, 3))
        self.assertEqual(r.context["fasting"], ["Lipid Profile"])
        self.assertEqual({x["tube"]: [s.name for s in x["tests"]] for x in r.context["samples"]},
                         {self.lipid.sample_tube: ["Lipid Profile"], self.cbc.sample_tube: ["CBC"]})
        self.assertContains(r, "Blood cells.")
        self.assertNotContains(r, "98765")
        r = self.client.get(self.small.get_absolute_url())
        self.assertNotContains(r, "আপনার সাশ্রয়")

    def test_pages_without_tests(self):
        p = Package.objects.create(name="Empty", lab=self.a)
        self.assertEqual(self.client.get(p.get_absolute_url()).status_code, 200)
        self.assertEqual(self.client.get(reverse("catalog:package_list")).status_code, 200)

    def test_booking_keeps_day_and_tells_about_replaced_package(self):
        self.client.force_login(User.objects.create_user(phone="01711111111", password=None, name="A"))
        day = timezone.localdate() + timedelta(days=2)
        self.client.post(reverse("orders:cart_add_package", args=[self.small.pk]))
        r = self.client.post(reverse("orders:cart_add_package", args=[self.big.pk]), {"day": day.isoformat()}, follow=True)
        self.assertTrue(any("আগের Fever pack" in str(m) for m in r.context["messages"]))
        r = self.client.get(reverse("orders:checkout"))
        self.assertEqual(r.context["form"].initial["sample_collection_date"], day)
        self.assertContains(self.client.get(reverse("catalog:package_list")), "কার্টে আছে")
        self.assertContains(self.client.get(self.big.get_absolute_url()), "কার্ট দেখুন")
