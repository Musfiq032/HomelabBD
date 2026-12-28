from decimal import Decimal

from datetime import timedelta

from django.core.management import call_command
from django.test import TestCase
from django.urls import reverse
from django.utils import timezone

from accounts.models import User
from catalog.samples import SAMPLE_INFO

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


class HomeLabNamesTests(TestCase):
    def test_hero_names_no_lab_and_unpriced_labs_stay_hidden(self):
        lab = Lab.objects.create(code="A", name="Lab A")
        Lab.objects.create(code="B", name="Lab B")  # কোনো দাম নেই
        LabPrice.objects.create(service=Service.objects.create(code=1, name="CBC"), lab=lab, price=400, b2b_price=200)
        r = self.client.get(reverse("core:home"))
        html = r.content.decode()
        hero = html[html.index('<section class="hero"'):html.index('data-journey')]
        self.assertNotIn("Lab A", hero)  # ল্যাব বদলাতে পারে, তাই ব্যানারে নাম থাকে না
        self.assertContains(r, "Lab A")  # দামের তুলনায় থাকে
        self.assertNotContains(r, "Lab B")


class HomeBodyMapTests(TestCase):
    def test_map_shows_only_groups_with_tests(self):
        heart = ServiceGroup.objects.create(name="Heart Disease")
        ServiceGroup.objects.create(name="Liver Disease")  # কোনো টেস্ট নেই
        Service.objects.create(code=1, name="Troponin I", group=heart)
        Service.objects.create(code=2, name="Old test", group=heart, status="inactive")
        r = self.client.get(reverse("core:home"))
        self.assertEqual([(b["part"], b["group"].tests) for b in r.context["body_map"]], [("heart", 1)])
        self.assertContains(r, "?group=%d" % heart.pk)
        self.assertNotContains(r, "at-liver")


class ServiceFilterTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.blood = ServiceGroup.objects.create(name="Diabetes")
        cls.urine = ServiceGroup.objects.create(name="Urine")
        cls.a, cls.b = Lab.objects.create(code="A", name="Lab A"), Lab.objects.create(code="B", name="Lab B")
        rows = [("RBS", cls.blood, "Sodium Fluoride", 1, 5, {cls.a: 200, cls.b: 700}),
                ("HbA1c", cls.blood, "EDTA Blood", 3, 9, {cls.a: 900}),
                ("Urine RME", cls.urine, "URINE", 1, 1, {cls.b: 500}),
                ("No price", cls.urine, "", 7, 0, {})]
        for i, (name, group, sample, days, booked, prices) in enumerate(rows, 1):
            s = Service.objects.create(code=i, name=name, group=group, sample_type=sample, report_days=days, book_count=booked)
            for lab, price in prices.items():
                LabPrice.objects.create(service=s, lab=lab, price=price)

    def get(self, **params):
        return self.client.get(reverse("catalog:service_list"), params)

    def names(self, **params):
        return [s.name for s in self.get(**params).context["page_obj"]]

    def test_each_filter_and_combination(self):
        self.assertEqual(self.names(), ["HbA1c", "RBS", "Urine RME", "No price"])  # জনপ্রিয় আগে
        self.assertEqual(self.names(group=self.blood.pk, days="1"), ["RBS"])
        self.assertEqual(self.names(group=[self.blood.pk, self.urine.pk], price="500"), ["RBS", "Urine RME"])
        self.assertEqual(self.names(sample="blood"), ["HbA1c", "RBS"])
        self.assertEqual(self.names(sample="urine"), ["Urine RME"])

    def test_lab_filter_uses_that_labs_price(self):
        r = self.get(lab=self.b.pk, sort="price")
        self.assertEqual([(s.name, s.min_price) for s in r.context["page_obj"]], [("Urine RME", 500), ("RBS", 700)])
        self.assertEqual(self.names(lab=self.b.pk, price="500"), ["Urine RME"])

    def test_sort_puts_missing_price_last(self):
        self.assertEqual(self.names(sort="price"), ["RBS", "Urine RME", "HbA1c", "No price"])
        self.assertEqual(self.names(sort="-price"), ["HbA1c", "Urine RME", "RBS", "No price"])

    def test_counts_match_what_choosing_the_option_gives(self):
        facets = self.get(group=self.blood.pk).context["facets"]
        for key, options in facets.items():
            for o in options:
                params = {"group": self.blood.pk, key: o["value"]}
                self.assertEqual(o["n"], self.get(**params).context["total"], (key, o))

    def test_bad_values_are_ignored(self):
        self.assertEqual(self.get(group="x", price="1", days="9", sample="?", lab="", sort="zz", page="99").context["total"], 4)

    def test_card_shows_when_test_is_in_cart(self):
        s = Service.objects.get(name="RBS")
        url = reverse("orders:cart_add_service", args=[s.pk])
        self.assertContains(self.get(), url)
        r = self.client.post(url, {"back": reverse("catalog:service_list")}, follow=True)
        self.assertNotContains(r, url)
        self.assertContains(r, "কার্টে আছে")


class ServiceDetailTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        group = ServiceGroup.objects.create(name="Diabetes")
        cls.lab, other = Lab.objects.create(code="A", name="Lab A"), Lab.objects.create(code="B", name="Lab B")
        cls.fbs = Service.objects.create(code=1, name="FBS (Fasting Blood Sugar)", group=group, sample_type="Sodium Fluoride",
                                         description="Indication: Measures glucose.\nWhy it’s needed: Finds diabetes.")
        cls.rbs = Service.objects.create(code=2, name="RBS", group=group, sample_type="Blood", description="Random sugar.")
        LabPrice.objects.create(service=cls.fbs, lab=cls.lab, price=300, b2b_price=98765)
        LabPrice.objects.create(service=cls.fbs, lab=other, price=450)
        LabPrice.objects.create(service=cls.rbs, lab=cls.lab, price=250)

    def test_page_shows_total_sections_and_no_b2b(self):
        r = self.client.get(self.fbs.get_absolute_url())
        self.assertEqual(r.context["first_total"], 550)  # 300 + কালেকশন 200 + ম্যাটেরিয়াল 50
        self.assertEqual([t for t, _ in r.context["about"]], ["এই টেস্টে কী দেখা হয়", "কেন করা হয়"])
        self.assertContains(r, "ধূসর ঢাকনার টিউব")
        self.assertContains(r, "খালি পেটে নমুনা দিতে হয়")
        self.assertNotContains(r, "98765")
        self.assertEqual([s.name for s in r.context["related"]], ["RBS"])

    def test_plain_description_and_unknown_fasting(self):
        self.assertEqual(self.rbs.about(), [("টেস্টটি সম্পর্কে", "Random sugar.")])
        self.assertFalse(self.rbs.needs_fasting)

    def test_works_without_price_description_or_sample(self):
        s = Service.objects.create(code=3, name="Rare test")
        self.assertContains(self.client.get(s.get_absolute_url()), "দাম জানতে কল করুন")

    def test_every_sample_has_text(self):
        for text in ["Serum", "EDTA Blood", "Citrate plasma", "Sodium Fluoride", "Lithium Heparin Blood", "Blood",
                     "Urine", "Stool", "Sputum/Fluid/Blood/Urine", "CSF", ""]:
            self.assertIn(Service(sample_type=text).sample_tube, SAMPLE_INFO)

    def test_chosen_day_is_filled_in_at_checkout(self):
        today = timezone.localdate()
        self.client.force_login(User.objects.create_user(phone="01711111111", password=None, name="A"))
        for text, expected in [((today + timedelta(days=2)).isoformat(), today + timedelta(days=2)),
                               ((today - timedelta(days=1)).isoformat(), None), ("2026-99-99", None), ("junk", None)]:
            self.client.post(reverse("orders:cart_add_service", args=[self.fbs.pk]), {"day": text})
            r = self.client.get(reverse("orders:checkout"))
            self.assertEqual(r.context["form"].initial["sample_collection_date"], expected, text)
