import json
from importlib import import_module

from django.apps import apps
from django.conf import settings
from django.core.management import call_command
from django.test import TestCase

from catalog.models import Service
from catalog.search import search_q
from catalog.service_texts import TEXTS, service_text, update_descriptions


class ServiceTextTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_catalog", verbosity=0)

    def test_every_text_has_a_trusted_source(self):
        self.assertEqual(len(TEXTS), 30)
        for s in Service.objects.filter(code__in=TEXTS):
            titles = [t for t, _ in s.about()]
            self.assertEqual(titles[:2], ["এই টেস্টে কী দেখা হয়", "কেন করা হয়"], s.name)
            self.assertTrue(s.sources(), s.name)
            for _, url in s.sources():
                self.assertRegex(url, r"^https://(medlineplus\.gov|www\.cdc\.gov)/")

    def test_only_untouched_texts_are_replaced(self):
        rows = {r["code"]: r.get("description") or "" for r in json.loads(
            (settings.BASE_DIR / "seed_data" / "services.json").read_text(encoding="utf-8"))}
        Service.objects.filter(code=26).update(description=rows[26])
        Service.objects.filter(code=1).update(description=rows[1].replace("\n", "\r\n"))
        Service.objects.filter(code=417).update(description="আমাদের নিজের লেখা")
        import_module("catalog.migrations.0003_bangla_descriptions").forwards(apps, None)
        text = dict(Service.objects.filter(code__in=(26, 1, 417)).values_list("code", "description"))
        self.assertEqual(text, {26: service_text(26, ""), 1: service_text(1, ""), 417: "আমাদের নিজের লেখা"})
        self.assertEqual(update_descriptions(Service), 0)

    def test_page_shows_bangla_text_and_source_link(self):
        r = self.client.get(Service.objects.get(code=304).get_absolute_url())
        self.assertContains(r, '<dd lang="bn">ডেঙ্গু')
        self.assertContains(r, 'href="https://www.cdc.gov/dengue/')
        self.assertNotContains(r, "উৎস:")
        self.assertNotContains(r, "কী দেখা হয়:")

    def test_search_still_finds_them(self):
        for query, code in (("anemia", 2), ("রক্তশূন্যতা", 54), ("diabetes", 11), ("থাইরয়েড", 109), ("kidney", 26),
                            ("liver", 74), ("কিডনি", 18), ("gout", 195), ("Fever", 304), ("blood sugar", 9)):
            self.assertTrue(Service.objects.filter(search_q(query), code=code).exists(), query)
