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

    def test_suggest_returns_matches_with_price(self):
        url = reverse("catalog:service_suggest")
        self.assertEqual(self.client.get(url, {"q": "cb"}).json()["results"],
                         [{"name": "CBC", "url": self.cbc.get_absolute_url(), "price": 400}])
        self.assertEqual(self.client.get(url, {"q": "c"}).json()["results"], [])  # এক অক্ষরে খোঁজে না

    def test_home_compares_lab_prices_without_b2b(self):
        other = Lab.objects.create(code="L2", name="Other Lab")
        LabPrice.objects.create(service=self.sugar, lab=other, price=350, b2b_price=98765)
        r = self.client.get(reverse("core:home"))
        first = r.context["compare"][0]  # দাম আলাদা এমন টেস্ট আগে আসে
        self.assertEqual((first["name"], [p["price"] for p in first["prices"]]), ("RBS", [200, 350]))
        self.assertNotContains(r, "98765")

    def test_home_price_table_marks_lowest_price(self):
        other = Lab.objects.create(code="L2", name="Other Lab")
        LabPrice.objects.create(service=self.sugar, lab=other, price=350, b2b_price=300)
        r = self.client.get(reverse("core:home"))
        self.assertEqual(r.context["table_labs"], ["Other Lab", "Test Lab"])
        rows = {row["service"].name: [(c["price"], c["low"]) for c in row["cells"]] for row in r.context["price_table"]}
        self.assertEqual(rows["RBS"], [(350, False), (200, True)])
        self.assertEqual(rows["CBC"][0], (None, False))  # এই ল্যাবে দাম নেই, শুধু এক দাম হলে দাগও নেই
        self.assertFalse(rows["CBC"][1][1])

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
