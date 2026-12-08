"""সেশনভিত্তিক কার্ট। পুরনো React-এর CartProvider-এর কাজ, কিন্তু ব্রাউজারের বদলে সার্ভারে।

সেশনে যা থাকে: {"services": [টেস্টের id], "package": প্যাকেজ id বা None, "lab": ল্যাব id, "coupon": কোড}
একটি অর্ডার একটি ল্যাবেই যায়, তাই কার্টেও একটিই ল্যাব থাকে। প্যাকেজ থাকলে তার ল্যাবই কার্টের ল্যাব।
"""
from decimal import Decimal

from catalog.models import Lab, LabPrice, Package, Service
from core.models import SiteSetting, Status

SESSION_KEY = "cart"


def setting_amount(name, default):
    try:
        return Decimal(str(SiteSetting.get(name, default)))
    except Exception:
        return Decimal(default)


class Cart:
    def __init__(self, request):
        self.session = request.session
        self.data = self.session.get(SESSION_KEY) or {"services": [], "package": None, "lab": None, "coupon": None}

    def save(self):
        self.session[SESSION_KEY] = self.data
        self.session.modified = True

    # ---- পরিবর্তন ----
    def add_service(self, service_id, lab_id=None):
        if service_id not in self.data["services"]:
            self.data["services"].append(service_id)
        if lab_id and not self.data["package"]:
            self.data["lab"] = lab_id
        self.save()

    def remove_service(self, service_id):
        self.data["services"] = [s for s in self.data["services"] if s != service_id]
        self.save()

    def set_package(self, package):
        self.data["package"] = package.pk
        self.data["lab"] = package.lab_id
        self.save()

    def remove_package(self):
        self.data["package"] = None
        self.save()

    def set_lab(self, lab_id):
        if not self.data["package"]:
            self.data["lab"] = lab_id
            self.save()

    def set_coupon(self, code):
        self.data["coupon"] = code
        self.save()

    def clear(self):
        self.session.pop(SESSION_KEY, None)

    @property
    def is_empty(self):
        return not self.data["services"] and not self.data["package"]

    # ---- হিসাব ----
    def summary(self, report_mode="soft-copy"):
        services = list(Service.objects.active().filter(pk__in=self.data["services"]).order_by("name"))
        package = Package.objects.active().filter(pk=self.data["package"]).select_related("lab").first()
        package_services = list(package.services.all()) if package else []

        # কার্টের টেস্টগুলো কোন কোন ল্যাবে আছে, আর প্রতিটি ল্যাবে মোট কত
        all_ids = [s.pk for s in services]
        prices = LabPrice.objects.filter(service__in=all_ids, lab__status=Status.ACTIVE).select_related("lab")
        by_lab = {}
        for p in prices:
            by_lab.setdefault(p.lab, {})[p.service_id] = p
        lab_options = []
        for lab, rows in by_lab.items():
            if package and lab.pk != package.lab_id:
                continue
            lab_options.append({"lab": lab, "complete": len(rows) == len(all_ids),
                                "total": sum((r.price for r in rows.values()), Decimal("0"))})
        lab_options.sort(key=lambda o: (not o["complete"], o["total"]))

        lab = package.lab if package else Lab.objects.filter(pk=self.data["lab"], status=Status.ACTIVE).first()
        if not lab and lab_options:
            lab = lab_options[0]["lab"]
            self.data["lab"] = lab.pk
            self.save()

        lines, missing = [], []
        chosen = by_lab.get(lab, {}) if lab else {}
        for s in services:
            if s.pk in chosen:
                lines.append({"service": s, "price": chosen[s.pk].price, "b2b": chosen[s.pk].b2b_price})
            else:
                missing.append(s)

        package_lines = []
        if package:
            pp = {p.service_id: p for p in LabPrice.objects.filter(lab=package.lab, service__in=package_services)}
            for s in package_services:
                if s.pk in pp:
                    package_lines.append({"service": s, "price": pp[s.pk].price, "b2b": pp[s.pk].b2b_price})

        subtotal = sum((l["price"] for l in lines + package_lines), Decimal("0"))
        package_discount = (package.regular_price - package.price) if package else Decimal("0")
        collection = setting_amount("Collection charge", "200") if not self.is_empty else Decimal("0")
        hard_copy = setting_amount("Hard copy charge", "100") if report_mode == "both" and not self.is_empty else Decimal("0")
        material = setting_amount("Material cost", "50") if not self.is_empty else Decimal("0")

        return {
            "lab": lab,
            "lab_options": lab_options,
            "lines": lines,
            "missing": missing,
            "package": package,
            "package_lines": package_lines,
            "subtotal": subtotal,
            "package_discount": package_discount,
            "collection_charge": collection + hard_copy,
            "material_cost": material,
            "coupon_code": self.data.get("coupon"),
            "total_before_coupon": subtotal - package_discount + collection + hard_copy + material,
            "count": len(services) + (1 if package else 0),
        }
