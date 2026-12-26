"""টেস্টের তালিকার ফিল্টার: বিষয়, ল্যাব, দাম, রিপোর্টের সময় ও নমুনার ধরন।

মোট টেস্ট কয়েকশ, তাই সব টেস্ট একবারে এনে Python-এ ছাঁকি। এতে প্রতিটি অপশনের পাশে
"বাছলে কয়টি টেস্ট থাকবে" সংখ্যাটাও আলাদা কুয়েরি ছাড়াই পাওয়া যায়।
নতুন দামের ধাপ বা রোগের শর্টকাট লাগলে শুধু নিচের তালিকাগুলো বদলান।
"""
from collections import defaultdict
from urllib.parse import urlencode

from core.models import Status

from .models import Lab, LabPrice, Service, ServiceGroup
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


class ServiceFilter:
    KEYS = ("group", "lab", "price", "days", "sample")

    def __init__(self, params):
        self.q = params.get("q", "").strip()
        self.sort = params.get("sort", "") if params.get("sort") in dict(SORTS) else ""
        used = Service.objects.active().values("group_id")
        groups = ServiceGroup.objects.filter(type=ServiceGroup.Type.SERVICE, status=Status.ACTIVE, pk__in=used)
        labs = Lab.objects.filter(status=Status.ACTIVE, prices__isnull=False).distinct()
        self.choices = {
            "group": [(str(g.pk), g.name) for g in groups], "lab": [(str(lab.pk), lab.name) for lab in labs],
            "price": [b[:2] for b in PRICE_BANDS], "days": [r[:2] for r in REPORT_DAYS], "sample": SAMPLES}
        # তালিকায় নেই এমন মান (পুরনো লিংক, ভুল ঠিকানা) বাদ যায়
        self.on = {k: [v for v, _ in self.choices[k] if v in params.getlist(k)] for k in self.KEYS}
        self.on["days"] = self.on["days"][:1]

        services = Service.objects.active().select_related("group")
        if self.q:
            services = services.filter(search_q(self.q))
        self.services = list(services)
        self.prices = defaultdict(dict)  # টেস্ট -> {ল্যাব: দাম}
        for service, lab, price in (LabPrice.objects.filter(lab__status=Status.ACTIVE)
                                    .values_list("service_id", "lab_id", "price")):
            self.prices[service][str(lab)] = price

    # ---- একটি টেস্ট একটি শর্তে মেলে কি না
    def _price(self, s, labs):
        found = [p for lab, p in self.prices[s.pk].items() if not labs or lab in labs]
        return min(found) if found else None

    def _match(self, s, key, chosen, labs):
        if key == "group":
            return str(s.group_id) in chosen
        if key == "lab":
            return any(lab in self.prices[s.pk] for lab in chosen)
        if key == "sample":
            return s.sample_kind in chosen
        if key == "days":
            return s.report_days <= int(chosen[0])
        price = self._price(s, labs)
        return price is not None and any(low < price <= high for v, _, low, high in PRICE_BANDS if v in chosen)

    def _passes(self, s, on):
        return all(self._match(s, k, on[k], on["lab"]) for k in self.KEYS if on[k])

    # ---- ফলাফল
    def results(self):
        rows = [s for s in self.services if self._passes(s, self.on)]
        for s in rows:
            s.min_price = self._price(s, self.on["lab"])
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

    def _options(self, key, pairs):
        out = []
        for value, label in pairs:
            on = dict(self.on, **{key: [value]})
            out.append({"value": value, "label": label, "on": value in self.on[key],
                        "n": sum(self._passes(s, on) for s in self.services)})
        return out

    def facets(self):
        """সাইডবারের সব অপশন, পাশে সংখ্যাসহ। সংখ্যা = বাকি ফিল্টার যেমন আছে রেখে এটি বাছলে কয়টি টেস্ট।"""
        return {k: self._options(k, self.choices[k]) for k in self.KEYS}

    # ---- লিংক
    def url(self, without=None):
        """এখনকার ফিল্টারের ঠিকানা; without=(key, value) দিলে সেটি বাদে।"""
        pairs = [("q", self.q)] if self.q else []
        pairs += [(k, v) for k in self.KEYS for v in self.on[k] if (k, v) != without]
        if self.sort:
            pairs.append(("sort", self.sort))
        return "?" + urlencode(pairs)

    def chips(self, facets):
        return [{"label": ("রিপোর্ট " if k == "days" else "") + o["label"], "url": self.url((k, o["value"]))}
                for k in self.KEYS for o in facets[k] if o["on"]]
