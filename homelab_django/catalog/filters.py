"""টেস্ট ও প্যাকেজের তালিকার ফিল্টার: বিষয়, ল্যাব, দাম, রিপোর্টের সময়, নমুনার ধরন ইত্যাদি।

মোট টেস্ট কয়েকশ, তাই সব একবারে এনে Python-এ ছাঁকি। এতে প্রতিটি অপশনের পাশে
"বাছলে কয়টি টেস্ট থাকবে" সংখ্যাটাও আলাদা কুয়েরি ছাড়াই পাওয়া যায়।
নতুন দামের ধাপ বা রোগের শর্টকাট লাগলে শুধু নিচের তালিকাগুলো বদলান।
"""
from collections import defaultdict
from urllib.parse import urlencode

from django.db.models import Q

from core.models import Status

from .labels import GROUPS
from .models import Lab, LabPrice, Package, Service, ServiceGroup
from .search import search_q

# (GET-এর মান, লেখা, এর বেশি, এই পর্যন্ত)
PRICE_BANDS = [
    ("500", "৳500 পর্যন্ত", 0, 500),
    ("1000", "৳501 থেকে ৳1000", 500, 1000),
    ("2000", "৳1001 থেকে ৳2000", 1000, 2000),
    ("5000", "৳2001 থেকে ৳5000", 2000, 5000),
    ("more", "৳5000-এর বেশি", 5000, float("inf")),
]
REPORT_DAYS = [("1", "১ দিনে", 1), ("3", "৩ দিনের মধ্যে", 3), ("7", "৭ দিনের মধ্যে", 7)]
SAMPLES = [("blood", "রক্ত"), ("urine", "প্রস্রাব"), ("stool", "মল"), ("other", "সোয়াব ও অন্যান্য")]
SORTS = [("", "জনপ্রিয় আগে"), ("price", "দাম কম আগে"), ("-price", "দাম বেশি আগে"),
         ("days", "রিপোর্ট দ্রুত আগে"), ("name", "নামের ক্রমে")]
# পেজের ওপরের শর্টকাট: গ্রুপের নাম (অ্যাডমিনে যেমন আছে) -> বাংলা নাম, আইকন
TOPICS = [
    ("Diabetes", "ডায়াবেটিস", "sugar"), ("Thyroid Disorders", "থাইরয়েড", "thyroid"),
    ("Heart Disease", "হার্ট", "heart"), ("Liver Disease", "লিভার", "liver"),
    ("Kidney Disease", "কিডনি", "kidney"), ("Vitamins", "ভিটামিন", "pill"),
    ("Infectious Diseases", "সংক্রমণ", "virus"), ("Allergy Tests", "এলার্জি", "flower"),
]

PACKAGE_BANDS = [
    ("1000", "৳1000 পর্যন্ত", 0, 1000),
    ("3000", "৳1001 থেকে ৳3000", 1000, 3000),
    ("5000", "৳3001 থেকে ৳5000", 3000, 5000),
    ("more", "৳5000-এর বেশি", 5000, float("inf")),
]
PACKAGE_SORTS = [("", "জনপ্রিয় আগে"), ("price", "দাম কম আগে"), ("-price", "দাম বেশি আগে"),
                 ("save", "সাশ্রয় বেশি আগে"), ("tests", "টেস্ট বেশি আগে")]
PACKAGE_TOPICS = [
    ("Health Checkup", "সাধারণ চেকআপ", "heart"), ("Fever Checkup", "জ্বর", "fever"),
    ("Women's Care", "নারীস্বাস্থ্য", "woman"), ("Child Care", "শিশু", "child"), ("Covid checkup", "কোভিড", "virus"),
]


def in_bands(price, bands, chosen):
    return price is not None and any(low < price <= high for v, _, low, high in bands if v in chosen)


def group_choices(groups):
    """বাংলা নামের ক্রমে; "অন্যান্য" সবার শেষে।"""
    return [(str(g.pk), g.label) for g in sorted(groups, key=lambda g: (g.name == "Others", g.label))]


class ListFilter:
    """ঠিকানার মান পড়া, সংখ্যা গোনা ও লিংক বানানো। কোন শর্ত কীভাবে মেলে তা সাবক্লাসে (match, results)।"""
    KEYS = ()    # GET-এর নাম, যে ক্রমে দেখায়
    SINGLE = ()  # যেগুলোতে একটিই মান চলে
    SORTS = []

    def __init__(self, params):
        self.q = params.get("q", "")[:100].strip()
        self.sort = params.get("sort", "") if params.get("sort") in dict(self.SORTS) else ""
        self.items = self.load()
        self.choices = self.load_choices()
        # তালিকায় নেই এমন মান (পুরনো লিংক, ভুল ঠিকানা) বাদ যায়
        self.on = {k: [v for v, _ in self.choices[k] if v in params.getlist(k)] for k in self.KEYS}
        for k in self.SINGLE:
            self.on[k] = self.on[k][:1]

    def passes(self, item, on):
        return all(self.match(item, k, on[k], on) for k in self.KEYS if on[k])

    def facets(self):
        """সব অপশন, পাশে সংখ্যাসহ। সংখ্যা = বাকি ফিল্টার যেমন আছে রেখে এটি বাছলে কয়টি থাকে।"""
        return {key: [{"value": value, "label": label, "on": value in self.on[key],
                       "n": sum(self.passes(i, dict(self.on, **{key: [value]})) for i in self.items)}
                      for value, label in self.choices[key]] for key in self.KEYS}

    def url(self, without=None):
        """এখনকার ফিল্টারের ঠিকানা; without=(key, value) দিলে সেটি বাদে।"""
        pairs = [("q", self.q)] if self.q else []
        pairs += [(k, v) for k in self.KEYS for v in self.on[k] if (k, v) != without]
        if self.sort:
            pairs.append(("sort", self.sort))
        return "?" + urlencode(pairs)

    def context(self, topics, topic_key):
        """তালিকার টেমপ্লেটে (catalog/_list.html) যা যা লাগে।"""
        facets = self.facets()
        chosen = [o for o in facets[topic_key] if o["on"]]
        values = {o["label"]: o["value"] for o in facets[topic_key]}
        topics = [(GROUPS.get(name, name), label, icon) for name, label, icon in topics]
        query = self.url()
        return {
            "facets": facets, "sorts": self.SORTS, "sort": self.sort, "q": self.q,
            "chips": [{"label": ("রিপোর্ট " if k == "days" else "") + o["label"], "url": self.url((k, o["value"]))}
                      for k in self.KEYS for o in facets[k] if o["on"]],
            "group_title": chosen[0]["label"] if len(chosen) == 1 else "",
            "topic_key": topic_key,
            "topics": [{"value": values[name], "label": label, "icon": icon, "on": [values[name]] == self.on[topic_key]}
                       for name, label, icon in topics if name in values],
            "here": query if len(query) > 1 else "",
            "querystring": query[1:] + "&" if len(query) > 1 else "",
        }


class ServiceFilter(ListFilter):
    KEYS = ("group", "lab", "price", "days", "sample")
    SINGLE = ("days",)
    SORTS = SORTS

    def load(self):
        services = Service.objects.active().select_related("group")
        if self.q:
            services = services.filter(search_q(self.q))
        self.prices = defaultdict(dict)  # টেস্ট -> {ল্যাব: দাম}
        for service, lab, price in (LabPrice.objects.filter(lab__status=Status.ACTIVE)
                                    .values_list("service_id", "lab_id", "price")):
            self.prices[service][str(lab)] = price
        return list(services)

    def load_choices(self):
        used = Service.objects.active().values("group_id")
        groups = ServiceGroup.objects.filter(type=ServiceGroup.Type.SERVICE, status=Status.ACTIVE, pk__in=used)
        labs = Lab.objects.filter(status=Status.ACTIVE, prices__isnull=False).distinct()
        return {"group": group_choices(groups), "lab": [(str(lab.pk), lab.name) for lab in labs],
                "price": [b[:2] for b in PRICE_BANDS], "days": [r[:2] for r in REPORT_DAYS], "sample": SAMPLES}

    def price(self, s, labs):
        found = [p for lab, p in self.prices[s.pk].items() if not labs or lab in labs]
        return min(found) if found else None

    def match(self, s, key, chosen, on):
        if key == "group":
            return str(s.group_id) in chosen
        if key == "lab":
            return any(lab in self.prices[s.pk] for lab in chosen)
        if key == "sample":
            return s.sample_kind in chosen
        if key == "days":
            return s.report_days <= int(chosen[0])
        return in_bands(self.price(s, on["lab"]), PRICE_BANDS, chosen)

    def results(self):
        rows = [s for s in self.items if self.passes(s, self.on)]
        for s in rows:
            s.min_price = self.price(s, self.on["lab"])
            s.lab_count = len(self.prices[s.pk])
        rows.sort(key=lambda s: s.name.lower())
        if self.sort in ("price", "-price"):
            sign = -1 if self.sort == "-price" else 1
            rows.sort(key=lambda s: (s.min_price is None, sign * (s.min_price or 0)))
        elif self.sort == "days":
            rows.sort(key=lambda s: s.report_days)
        elif not self.sort:
            rows.sort(key=lambda s: -s.book_count)
        return rows


class PackageFilter(ListFilter):
    KEYS = ("category", "price", "topic", "lab")
    SORTS = PACKAGE_SORTS

    def load(self):
        packages = Package.objects.active().select_related("lab", "category").prefetch_related("services__group")
        if self.q:
            packages = packages.filter(Q(name__icontains=self.q) | Q(description__icontains=self.q) |
                                       Q(services__in=Service.objects.filter(search_q(self.q)))).distinct()
        return [p.for_card() for p in packages]

    def load_choices(self):
        packages = Package.objects.active()
        named = lambda rows: [(str(r.pk), r.name) for r in rows]
        return {
            "category": group_choices(ServiceGroup.objects.filter(packages__in=packages, status=Status.ACTIVE).distinct()),
            "price": [b[:2] for b in PACKAGE_BANDS],
            "topic": group_choices(ServiceGroup.objects.filter(services__packages__in=packages).distinct()),
            "lab": named(Lab.objects.filter(packages__in=packages).distinct()),
        }

    def match(self, p, key, chosen, on):
        if key == "category":
            return str(p.category_id) in chosen
        if key == "lab":
            return str(p.lab_id) in chosen
        if key == "topic":
            return any(str(s.group_id) in chosen for s in p.tests)
        return in_bands(p.now, PACKAGE_BANDS, chosen)

    def results(self):
        order = {"price": lambda p: p.now, "-price": lambda p: -p.now, "save": lambda p: -p.saving,
                 "tests": lambda p: -len(p.tests), "": lambda p: -p.book_count}[self.sort]
        return sorted((p for p in self.items if self.passes(p, self.on)), key=lambda p: (order(p), p.name))
