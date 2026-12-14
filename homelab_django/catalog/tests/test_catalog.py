from decimal import Decimal

from django.core.management import call_command
from django.test import TestCase
from django.urls import reverse

from catalog.models import Lab, LabPrice, Package, Service, ServiceGroup
from orders.models import Order


class SeedTests(TestCase):
    def test_seed_loads_catalogue_and_is_repeatable(self):
        call_command("seed_catalog", verbosity=0)
        call_command("seed_catalog", verbosity=0)  # দ্বিতীয়বার চালালেও ডুপ্লিকেট হবে না
        self.assertEqual(Service.objects.count(), 420)
        self.assertEqual(Lab.objects.count(), 8)
        self.assertEqual(Package.objects.count(), 8)
        self.assertEqual(LabPrice.objects.count(), 901)
        self.assertEqual(Order.objects.count(), 0)  # গ্রাহকের ডাটা আসে না


class CatalogueViewTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.lab = Lab.objects.create(code="L1", name="Test Lab")
        cls.group = ServiceGroup.objects.create(name="Diabetes")
        cls.cbc = Service.objects.create(code=1, name="CBC", group=cls.group, sample_type="Blood")
        cls.sugar = Service.objects.create(code=2, name="RBS")
        LabPrice.objects.create(service=cls.cbc, lab=cls.lab, price=400, b2b_price=200)
        LabPrice.objects.create(service=cls.sugar, lab=cls.lab, price=200, b2b_price=100)
        cls.pkg = Package.objects.create(name="Basic", lab=cls.lab, discount_percentage=25)
        cls.pkg.services.set([cls.cbc, cls.sugar])

    def test_package_price_applies_discount(self):
        self.assertEqual(self.pkg.regular_price, Decimal("600"))
        self.assertEqual(self.pkg.price, Decimal("450"))

    def test_margin(self):
        self.assertEqual(self.cbc.prices.first().margin, Decimal("200"))

    def test_pages_render(self):
        for url in [reverse("core:home"), reverse("catalog:service_list"), self.cbc.get_absolute_url(),
                    reverse("catalog:package_list"), self.pkg.get_absolute_url(), reverse("core:faq"),
                    reverse("accounts:login")]:
            self.assertEqual(self.client.get(url).status_code, 200, url)

    def test_search_and_group_filter(self):
        r = self.client.get(reverse("catalog:service_list"), {"q": "cbc"})
        self.assertContains(r, "CBC")
        self.assertNotContains(r, "RBS")
        r = self.client.get(reverse("catalog:service_list"), {"group": self.group.pk})
        self.assertEqual(r.context["total"], 1)

    def test_inactive_service_is_hidden(self):
        self.sugar.status = "deactive"
        self.sugar.save()
        self.assertEqual(self.client.get(self.sugar.get_absolute_url()).status_code, 404)


class BanglaSearchTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.group = ServiceGroup.objects.create(name="Thyroid Disorders")
        Service.objects.create(code=1, name="TSH (Thyroid Stimulating Hormone)", group=cls.group)
        Service.objects.create(code=2, name="Dengue NS1 Antigen")
        Service.objects.create(code=3, name="CBC")

    def names(self, q):
        r = self.client.get(reverse("catalog:service_list"), {"q": q})
        return [s.name for s in r.context["page_obj"]]

    def test_bangla_words_find_english_tests(self):
        self.assertEqual(self.names("থাইরয়েড"), ["TSH (Thyroid Stimulating Hormone)"])
        self.assertEqual(self.names("ডেঙ্গু টেস্ট"), ["Dengue NS1 Antigen"])

    def test_both_ways_of_typing_ya_with_nukta(self):
        self.assertEqual(self.names("থাইরয়েড"), ["TSH (Thyroid Stimulating Hormone)"])
        self.assertEqual(self.names("থাইরয়েড"), ["TSH (Thyroid Stimulating Hormone)"])

    def test_short_bangla_word_inside_other_word_is_ignored(self):
        Service.objects.create(code=4, name="Stool R/E")
        self.assertEqual(self.names("মল"), ["Stool R/E"])
        self.assertEqual(self.names("কমলা"), [])  # "কমলা"-র ভেতরে "মল" আছে, কিন্তু স্টুল টেস্ট না
        self.assertEqual(self.names("মলের পরীক্ষা"), ["Stool R/E"])
        self.assertEqual(self.names("ডেঙ্গু/মল?"), ["Dengue NS1 Antigen", "Stool R/E"])

    def test_short_english_code_matches_only_at_word_start(self):
        Service.objects.create(code=5, name="Total IgE")
        Service.objects.create(code=6, name="Digestive Panel", description="digestive enzymes")
        self.assertEqual(self.names("এলার্জি"), ["Total IgE"])

    def test_english_and_group_search_still_work(self):
        self.assertEqual(self.names("cbc"), ["CBC"])
        self.assertEqual(self.names("disorders"), ["TSH (Thyroid Stimulating Hormone)"])


class HomeLabCountTests(TestCase):
    def test_home_counts_only_labs_with_prices(self):
        lab = Lab.objects.create(code="A", name="Lab A")
        Lab.objects.create(code="B", name="Lab B")  # কোনো দাম নেই
        LabPrice.objects.create(service=Service.objects.create(code=1, name="CBC"), lab=lab, price=400, b2b_price=200)
        r = self.client.get(reverse("core:home"))
        self.assertEqual(list(r.context["labs"]), [lab])

    def test_home_skips_labs_whose_tests_are_all_inactive(self):
        lab = Lab.objects.create(code="A", name="Lab A")
        old = Service.objects.create(code=1, name="Old test", status="deactive")
        LabPrice.objects.create(service=old, lab=lab, price=400, b2b_price=200)
        r = self.client.get(reverse("core:home"))
        self.assertEqual(list(r.context["labs"]), [])
