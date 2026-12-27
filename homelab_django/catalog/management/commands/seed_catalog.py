"""পুরনো MongoDB থেকে এক্সপোর্ট করা ক্যাটালগ ডাটা নতুন ডাটাবেসে তোলে।

চালাতে:  python manage.py seed_catalog

- শুধু ক্যাটালগ: ল্যাব, টেস্ট ও ল্যাবভিত্তিক দাম, গ্রুপ, প্যাকেজ, ব্যানার, বিভাগ/জেলা/থানা,
  খরচের ক্যাটাগরি, HR বিভাগ/পদবি, সেটিংস।
- গ্রাহক, অর্ডার, পেমেন্ট ইত্যাদি নেওয়া হয় না।
- বারবার চালানো নিরাপদ: আগে থাকলে আপডেট করে, নতুন হলে তৈরি করে।
- ছবিগুলো (ব্যানার/প্যাকেজ/ল্যাব লোগো) পুরনো সার্ভারে ছিল, রিপোতে নেই। অফিস প্যানেল থেকে আবার আপলোড করতে হবে।
"""
import json
from decimal import Decimal
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils.text import slugify

from catalog.cleanup import PACKAGE_NAMES, clean_service_name, is_call_only, package_text
from catalog.models import Banner, Lab, LabPrice, Package, Service, ServiceDivision, ServiceGroup
from catalog.service_texts import service_text
from core.models import SiteSetting, Status
from finance.models import ExpenseCategory
from hr.models import Department, Designation
from locations.models import District, Division, Thana

SEED_DIR = Path(settings.BASE_DIR) / "seed_data"


def load(name):
    return json.loads((SEED_DIR / f"{name}.json").read_text(encoding="utf-8"))


def oid(value):
    """Mongo-র {"$oid": "..."} থেকে শুধু আইডি স্ট্রিং।"""
    return value.get("$oid") if isinstance(value, dict) else value


def status_of(row):
    return Status.ACTIVE if row.get("status", "active") == "active" else Status.INACTIVE


def money(v):
    return Decimal(str(v or 0))


class Command(BaseCommand):
    help = "পুরনো সাইটের ক্যাটালগ (টেস্ট, দাম, ল্যাব, প্যাকেজ, এলাকা) ডাটাবেসে তোলে"

    @transaction.atomic
    def handle(self, *args, **options):
        self.seed_locations()
        labs_by_oid, labs_by_name = self.seed_labs()
        groups = self.seed_groups()
        divisions = self.seed_divisions()
        services = self.seed_services(groups, divisions, labs_by_name)
        self.seed_packages(services, groups, labs_by_oid)
        self.seed_misc()
        self.stdout.write(self.style.SUCCESS("ক্যাটালগ সিড সম্পন্ন।"))

    def seed_locations(self):
        div_map = {}
        for r in load("divisions"):
            d, _ = Division.objects.update_or_create(
                name=r["name"], defaults={"bn_name": r["bn_name"], "lat": r.get("lat"), "lng": r.get("long")})
            div_map[str(r["id"])] = d
        dist_map = {}
        for r in load("districts"):
            d, _ = District.objects.update_or_create(
                division=div_map[str(r["division_id"])], name=r["name"],
                defaults={"bn_name": r["bn_name"], "lat": r.get("lat"), "lng": r.get("long")})
            dist_map[str(r["id"])] = d
        for r in load("thanas"):
            district = dist_map[str(r["district_id"])]
            Thana.objects.update_or_create(district=district, name=r["name"], defaults={"bn_name": r["bn_name"]})
            if not district.is_serviceable:  # যে জেলার থানা আছে সেখানে সেবা চালু ছিল
                district.is_serviceable = True
                district.save(update_fields=["is_serviceable"])
        self.stdout.write(f"  এলাকা: {Division.objects.count()} বিভাগ, {District.objects.count()} জেলা, "
                          f"{Thana.objects.count()} থানা")

    def seed_labs(self):
        by_oid, by_name = {}, {}
        for r in load("hospitals"):
            lab, _ = Lab.objects.update_or_create(
                name=r["name"].strip(),
                defaults={"code": r.get("code") or slugify(r["name"])[:20], "address": r.get("address", ""),
                          "status": status_of(r)})
            by_oid[oid(r["_id"])] = lab
            by_name[lab.name.lower()] = lab
        self.stdout.write(f"  ল্যাব: {len(by_oid)}")
        return by_oid, by_name

    def seed_groups(self):
        out = {}
        for r in load("servicegroups"):
            g, _ = ServiceGroup.objects.update_or_create(
                name=r["name"].strip(), defaults={"type": r.get("type", "service"), "status": status_of(r)})
            out[oid(r["_id"])] = g
        self.stdout.write(f"  গ্রুপ: {len(out)}")
        return out

    def seed_divisions(self):
        out = {}
        for r in load("servicedivisions"):
            d, _ = ServiceDivision.objects.update_or_create(name=r["name"].strip(),
                                                             defaults={"status": status_of(r)})
            out[oid(r["_id"])] = d
        return out

    def seed_services(self, groups, divisions, labs_by_name):
        out, price_rows, missing_labs = {}, 0, set()
        used_slugs = set()
        for r in load("services"):
            old_name = r["name"].strip()
            name = clean_service_name(old_name)
            slug = (r.get("slug") or slugify(old_name) or str(r["code"]))[:220]
            if slug in used_slugs:
                slug = f"{slug}-{r['code']}"
            used_slugs.add(slug)
            sample = (r.get("sampleType") or "").strip()
            s, created = Service.objects.update_or_create(
                code=r["code"],
                defaults={
                    "name": name,
                    "slug": slug,
                    "description": service_text(r["code"], r.get("description") or ""),
                    "sample_type": sample[:1].upper() + sample[1:] if sample else "",
                    "report_days": r.get("servicePeriod") or 1,
                    "group": groups.get(oid(r.get("serviceGroup"))),
                    "division": divisions.get(oid(r.get("serviceDivision"))),
                    "status": status_of(r),
                    "rating": money(r.get("rating")),
                    "rating_count": r.get("ratingCount") or 0,
                    "book_count": r.get("bookCount") or 0,
                },
            )
            if created and is_call_only(name):  # পরে অ্যাডমিনে বদলালে আবার সিড চালালেও থেকে যায়
                s.call_only = True
                s.save(update_fields=["call_only"])
            out[oid(r["_id"])] = s
            for v in r.get("priceVariant", []):
                lab = labs_by_name.get(v["hospital"].strip().lower())
                if not lab:
                    missing_labs.add(v["hospital"])
                    continue
                LabPrice.objects.update_or_create(
                    service=s, lab=lab,
                    defaults={"lab_code": v.get("code", ""), "price": money(v.get("price")),
                              "b2b_price": money(v.get("B2B")), "agent_price": money(v.get("agent")),
                              "discount": money(v.get("discount"))})
                price_rows += 1
        self.stdout.write(f"  টেস্ট: {len(out)}, ল্যাবভিত্তিক দাম: {price_rows}")
        if missing_labs:
            self.stdout.write(self.style.WARNING(f"  এই ল্যাবগুলো পাওয়া যায়নি: {', '.join(missing_labs)}"))
        return out

    def seed_packages(self, services, groups, labs_by_oid):
        n = 0
        for r in load("packages"):
            lab = labs_by_oid.get(oid(r.get("hospital")))
            if not lab:
                continue
            name, tests = r["name"].strip(), [services[oid(x)] for x in r.get("services", []) if oid(x) in services]
            slug = r.get("slug") or slugify(name)
            p, _ = Package.objects.update_or_create(
                name=PACKAGE_NAMES.get(name, name),
                defaults={"slug": slug, "lab": lab,
                          "category": groups.get(oid(r.get("serviceGroup"))),
                          "description": package_text(slug, r.get("description") or "", [s.name for s in tests]),
                          "discount_percentage": money(r.get("discountPercentage")),
                          "status": status_of(r), "book_count": r.get("bookCount") or 0})
            p.services.set(tests)
            n += 1
        self.stdout.write(f"  প্যাকেজ: {n}")

    def seed_misc(self):
        for r in load("banners"):
            Banner.objects.update_or_create(
                title=r["title"].strip(),
                defaults={"description": r.get("description", ""), "link": r.get("link", ""),
                          "target": r.get("target", "_self"), "status": status_of(r)})
        for r in load("expensecategories"):
            ExpenseCategory.objects.update_or_create(name=r["name"].strip(), defaults={"status": status_of(r)})
        for model, name in ((Department, "departments"), (Designation, "designations")):
            for r in load(name):
                model.objects.update_or_create(name=r["name"].strip(),
                                               defaults={"description": r.get("description", ""),
                                                         "status": status_of(r)})
        for r in load("settings"):
            SiteSetting.objects.get_or_create(name=r["name"], defaults={
                "value": str(r["value"]), "description": r.get("description") or ""})
        # অর্ডারের চার্জ (পুরনো সাইটে কোডে লেখা ছিল; এখন অফিস প্যানেলের "সাইট সেটিংস" থেকে বদলানো যায়)
        for name, value, desc in (("Collection charge", "200", "প্রতি অর্ডারে কালেকশন চার্জ (টাকা)"),
                                  ("Hard copy charge", "100", "হার্ড কপি রিপোর্ট চাইলে অতিরিক্ত (টাকা)"),
                                  ("Material cost", "50", "প্রতি অর্ডারে ম্যাটেরিয়াল খরচ (টাকা)"),
                                  ("Provider fee", "0", "প্রতি সংগ্রহে সংগ্রহকারীর পারিশ্রমিক (টাকা)")):
            SiteSetting.objects.get_or_create(name=name, defaults={"value": value, "description": desc})
        self.stdout.write("  ব্যানার, খরচের ক্যাটাগরি, HR বিভাগ/পদবি, সেটিংস: হয়েছে")
