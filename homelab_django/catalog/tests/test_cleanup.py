from django.core.management import call_command
from django.test import TestCase
from django.urls import reverse

from catalog.cleanup import PACKAGE_TEXTS, clean_catalog, is_call_only
from catalog.labels import GROUPS, sample_label
from catalog.models import Lab, LabPrice, Package, Service, ServiceGroup


class CleanCatalogTests(TestCase):
    def test_seeded_catalogue_is_clean(self):
        call_command("seed_catalog", verbosity=0)
        names = list(Service.objects.values_list("name", flat=True))
        self.assertFalse([n for n in names if "*" in n or "Prodile" in n or "Antiobdy" in n])
        self.assertTrue(Service.objects.get(name="Pus for C/S").call_only)
        for name in ("CBC", "Urine RME", "Sputum for C/S", "Stool R/M/E"):
            self.assertFalse(Service.objects.get(name=name).call_only, name)
        for slug, (_, _, text) in PACKAGE_TEXTS.items():
            self.assertEqual(Package.objects.get(slug=slug).description, text)
        self.assertFalse(Service.objects.filter(call_only=True, packages__isnull=False).exists())
        self.assertFalse(set(ServiceGroup.objects.values_list("name", flat=True)) - set(GROUPS))
        # অ্যাডমিনে টিক তুলে দিলে আবার সিড চালালেও ফেরে না
        Service.objects.filter(name="Pus for C/S").update(call_only=False)
        call_command("seed_catalog", verbosity=0)
        self.assertFalse(Service.objects.get(name="Pus for C/S").call_only)

    def test_live_database_is_fixed_but_admin_edits_stay(self):
        lab = Lab.objects.create(code="A", name="Lab A")
        make = lambda code, name: Service.objects.create(code=code, name=name, slug=f"t-{code}")
        tests = [make(1, "CBC"), make(2, "RBS (Random Blood Sugar)"), make(3, "Serum Creatinine")]
        star, taken = make(4, "Serum Zinc*"), make(5, "Lithium*")
        make(6, "Lithium")
        slug = star.slug
        old = "The Basic Health Package is a preventive plan with cholesterol."
        basic = Package.objects.create(name="Basic", slug="basic-health-package-1", lab=lab, description=old)
        basic.services.set(tests)
        child = Package.objects.create(name="Child care basic", slug="child-care-basic", lab=lab, description="নিজের লেখা")
        clean_catalog(Service, Package)
        for row in (star, taken, basic, child):
            row.refresh_from_db()
        self.assertEqual((star.name, star.slug, taken.name), ("Serum Zinc", slug, "Lithium*"))
        self.assertEqual(basic.description, PACKAGE_TEXTS[basic.slug][2])
        self.assertEqual((child.name, child.description), ("Child Care Basic", "নিজের লেখা"))
        # টেস্টের তালিকা বদলানো থাকলে বিবরণও বদলায় না
        Package.objects.filter(pk=basic.pk).update(description=old)
        basic.services.remove(tests[0])
        clean_catalog(Service, Package)
        basic.refresh_from_db()
        self.assertEqual(basic.description, old)

    def test_sample_labels(self):
        for text, label in [("EDTA Blood & Serum", "রক্ত"), ("URINE", "প্রস্রাব"), ("Serum/Fluid", "রক্ত বা শরীরের তরল"),
                            ("Serum, 24h Urine & Vol.", "রক্ত ও ২৪ ঘণ্টার প্রস্রাব"), ("Sodium Fluoride", "রক্ত"),
                            ("Saliva", "Saliva"), ("", "")]:
            self.assertEqual(sample_label(text), label)

    def test_call_only_rule(self):
        for name in ("Fluid for Cytology", "Ear Swab for C/S", "Bacterial Meningitis Screen by CSF", "Nail Clipping for C/S"):
            self.assertTrue(is_call_only(name), name)
        for name in ("ADA (Serum, CSF, Pleural, Synovial, Ascitic Fluid)", "Human Growth Hormone (HGH)", "Serum Calcium"):
            self.assertFalse(is_call_only(name), name)


class CallOnlyPageTests(TestCase):
    def test_cannot_be_bought_online(self):
        lab = Lab.objects.create(code="A", name="Lab A")
        s = Service.objects.create(code=1, name="Pus for C/S", sample_type="Pus", call_only=True, book_count=99)
        LabPrice.objects.create(service=s, lab=lab, price=900, b2b_price=98765)
        add = reverse("orders:cart_add_service", args=[s.pk])
        for url in (s.get_absolute_url(), reverse("catalog:service_list")):
            r = self.client.get(url)
            self.assertNotContains(r, add)
            self.assertContains(r, 'href="tel:')
            self.assertNotContains(r, "98765")
        self.assertEqual(self.client.get(reverse("core:home")).context["compare"], [])
        r = self.client.post(add, {"lab": lab.pk}, follow=True)
        self.assertRedirects(r, s.get_absolute_url())
        self.assertTrue(self.client.get(reverse("orders:cart")).context["s"]["count"] == 0)
