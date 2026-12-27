import re
from decimal import Decimal

from django.db import models
from django.urls import reverse
from django.utils.text import slugify

from core.models import Status, TimeStampedModel

from .labels import GROUPS, sample_label

SOURCE_HEAD = "উৎস"


class Lab(TimeStampedModel):
    """পার্টনার ল্যাব/হাসপাতাল (পুরনো `hospitals`), যেমন Thyrocare, Praava, Popular।"""

    code = models.CharField("কোড", max_length=20, unique=True)
    name = models.CharField("নাম", max_length=150, unique=True)
    address = models.CharField("ঠিকানা", max_length=255, blank=True)
    logo = models.ImageField("লোগো", upload_to="labs/", blank=True)
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        ordering = ["name"]
        verbose_name = "ল্যাব"
        verbose_name_plural = "ল্যাব"

    def __str__(self):
        return self.name


class ServiceDivision(TimeStampedModel):
    """বড় ভাগ, যেমন Pathology।"""

    name = models.CharField("নাম", max_length=100, unique=True)
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        ordering = ["name"]
        verbose_name = "সার্ভিস ডিভিশন"
        verbose_name_plural = "সার্ভিস ডিভিশন"

    def __str__(self):
        return self.name


class ServiceGroup(TimeStampedModel):
    """টেস্টের গ্রুপ (Hematology, Diabetes...) অথবা প্যাকেজের ক্যাটাগরি (Health Checkup...)।"""

    class Type(models.TextChoices):
        SERVICE = "service", "টেস্ট গ্রুপ"
        PACKAGE = "package", "প্যাকেজ ক্যাটাগরি"

    name = models.CharField("নাম", max_length=100, unique=True)
    type = models.CharField("ধরন", max_length=10, choices=Type.choices, default=Type.SERVICE)
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        ordering = ["name"]
        verbose_name = "সার্ভিস গ্রুপ"
        verbose_name_plural = "সার্ভিস গ্রুপ"

    def __str__(self):
        return self.name

    @property
    def label(self):
        """সাইটে দেখানোর বাংলা নাম (labels.py)।"""
        return GROUPS.get(self.name, self.name)


class ActiveQuerySet(models.QuerySet):
    def active(self):
        return self.filter(status=Status.ACTIVE)


class Service(TimeStampedModel):
    """একটি ডায়াগনস্টিক টেস্ট। দাম ল্যাব অনুযায়ী আলাদা, তাই দাম থাকে LabPrice টেবিলে।"""

    code = models.PositiveIntegerField("কোড", unique=True)
    name = models.CharField("নাম", max_length=200, unique=True)
    slug = models.SlugField(max_length=220, unique=True, allow_unicode=True)
    description = models.TextField("বিবরণ", blank=True)
    sample_type = models.CharField("স্যাম্পলের ধরন", max_length=100, blank=True, help_text="যেমন Blood, Urine")
    report_days = models.PositiveSmallIntegerField("রিপোর্ট পেতে কত দিন", default=1)
    division = models.ForeignKey(ServiceDivision, on_delete=models.SET_NULL, null=True, blank=True,
                                 related_name="services", verbose_name="ডিভিশন")
    group = models.ForeignKey(ServiceGroup, on_delete=models.SET_NULL, null=True, blank=True,
                              related_name="services", verbose_name="গ্রুপ")
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.ACTIVE)
    call_only = models.BooleanField("শুধু ফোনে বুকিং", default=False,
                                    help_text="বাসায় নমুনা নেওয়া না গেলে টিক দিন। সাইটে কেনার বোতামের বদলে কল করুন দেখাবে।")
    rating = models.DecimalField("রেটিং", max_digits=3, decimal_places=2, default=0)
    rating_count = models.PositiveIntegerField("রেটিং সংখ্যা", default=0)
    book_count = models.PositiveIntegerField("কতবার বুক হয়েছে", default=0)

    objects = ActiveQuerySet.as_manager()

    class Meta:
        ordering = ["name"]
        verbose_name = "টেস্ট"
        verbose_name_plural = "টেস্ট"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name) or str(self.code)
        super().save(*args, **kwargs)

    def get_absolute_url(self):
        return reverse("catalog:service_detail", args=[self.slug])

    @property
    def sample_tube(self):
        """কার্ডে কোন পাত্রের ছবি বসবে। রক্তের টিউবের ঢাকনার রঙ ল্যাবের প্রচলিত নিয়মে (EDTA বেগুনি ইত্যাদি)।"""
        text = self.sample_type.lower()
        if "sputum" in text or "body fluid" in text:
            return "other"
        for word, tube in (("edta", "edta"), ("serum", "serum"), ("citrat", "citrate"), ("fluoride", "fluoride"),
                           ("heparin", "heparin"), ("blood", "blood"), ("urine", "urine"),
                           ("stool", "stool")):
            if word in text:
                return tube
        return "other" if text else ""

    @property
    def sample_label(self):
        return sample_label(self.sample_type)

    @property
    def sample_kind(self):
        """ফিল্টারের জন্য নমুনার ধরন: blood, urine, stool, other; জানা না থাকলে খালি।"""
        tube = self.sample_tube
        return tube if tube in ("", "urine", "stool", "other") else "blood"

    @property
    def needs_fasting(self):
        """নাম বা নমুনা দেখে নিশ্চিত বোঝা গেলে True। বাকিগুলোতে টিম ফোনে জানায়, তাই অনুমান করি না।"""
        return bool(re.search(r"fasting|\bfbs\b|^lipid profile", f"{self.name}\n{self.sample_type}", re.I | re.M))

    def about(self):
        """বিবরণকে অংশে ভাগ করে: "কী দেখা হয়: ...", "কেন করা হয়: ...", "জেনে রাখুন: ..." (বা ইংরেজিতে "Indication: ...",
        "Why it's needed: ...") লেখা থাকলে আলাদা শিরোনামে। "উৎস: ..." লাইন এখানে আসে না, সেটি sources()-এ।
        ফল: [(বাংলা শিরোনাম, লেখা), ...]"""
        titles = {"indication": "এই টেস্টে কী দেখা হয়", "why it's needed": "কেন করা হয়", "why it matters": "কেন করা হয়",
                  "কী দেখা হয়": "এই টেস্টে কী দেখা হয়", "কেন করা হয়": "কেন করা হয়", "জেনে রাখুন": "জেনে রাখুন"}
        parts = []
        for line in self.description.replace("’", "'").splitlines():
            head, colon, rest = line.partition(":")
            if colon and head.strip() == SOURCE_HEAD:
                continue
            title = titles.get(head.strip().lower()) if colon else None
            if title:
                parts.append([title, rest.strip()])
            elif line.strip():
                if parts:
                    parts[-1][1] += "\n" + line.strip()
                else:
                    parts.append(["টেস্টটি সম্পর্কে", line.strip()])
        return [(t, text) for t, text in parts if text]

    def sources(self):
        """বিবরণের "উৎস: নাম https://..." লাইনগুলো। ফল: [(নাম, ঠিকানা), ...]"""
        return re.findall(rf"^{SOURCE_HEAD}:\s*(.+?)\s+(https://\S+)\s*$", self.description, re.M)

    @property
    def summary(self):
        """গুগলে দেখানোর এক লাইনের বিবরণ।"""
        about = self.about()
        return about[0][1] if about else ""

    def active_prices(self):
        return self.prices.filter(lab__status=Status.ACTIVE).select_related("lab").order_by("price")

    @property
    def lowest_price(self):
        row = self.active_prices().first()
        return row.price if row else None


class LabPrice(models.Model):
    """এক টেস্টের এক ল্যাবে দাম (পুরনো `priceVariant` অ্যারের একেকটা উপাদান)।

    price  = গ্রাহক যা দেয় (B2C)
    b2b_price = হোমল্যাব ল্যাবকে যা দেয় (B2B)। পার্থক্যটাই হোমল্যাবের মার্জিন।
    """

    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name="prices", verbose_name="টেস্ট")
    lab = models.ForeignKey(Lab, on_delete=models.CASCADE, related_name="prices", verbose_name="ল্যাব")
    lab_code = models.CharField("ল্যাবের কোড", max_length=30, blank=True)
    price = models.DecimalField("গ্রাহকের দাম (B2C)", max_digits=10, decimal_places=2)
    b2b_price = models.DecimalField("ল্যাবের দাম (B2B)", max_digits=10, decimal_places=2, default=0)
    agent_price = models.DecimalField("এজেন্ট দাম", max_digits=10, decimal_places=2, default=0)
    discount = models.DecimalField("ছাড় (%)", max_digits=5, decimal_places=2, default=0)

    class Meta:
        unique_together = [("service", "lab")]
        verbose_name = "ল্যাবভিত্তিক দাম"
        verbose_name_plural = "ল্যাবভিত্তিক দাম"

    def __str__(self):
        return f"{self.service} @ {self.lab}: ৳{self.price}"

    @property
    def margin(self):
        return self.price - self.b2b_price


class Package(TimeStampedModel):
    """কয়েকটি টেস্ট একসাথে, একটি নির্দিষ্ট ল্যাবে, ছাড়সহ।"""

    name = models.CharField("নাম", max_length=200, unique=True)
    slug = models.SlugField(max_length=220, unique=True, allow_unicode=True)
    category = models.ForeignKey(ServiceGroup, on_delete=models.SET_NULL, null=True, blank=True,
                                 limit_choices_to={"type": ServiceGroup.Type.PACKAGE},
                                 related_name="packages", verbose_name="ক্যাটাগরি")
    lab = models.ForeignKey(Lab, on_delete=models.PROTECT, related_name="packages", verbose_name="ল্যাব")
    services = models.ManyToManyField(Service, related_name="packages", verbose_name="টেস্টসমূহ")
    image = models.ImageField("ছবি", upload_to="packages/", blank=True)
    description = models.TextField("বিবরণ", blank=True)
    discount_percentage = models.DecimalField("ছাড় (%)", max_digits=5, decimal_places=2, default=0)
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.ACTIVE)
    book_count = models.PositiveIntegerField("কতবার বুক হয়েছে", default=0)

    objects = ActiveQuerySet.as_manager()

    class Meta:
        ordering = ["name"]
        verbose_name = "প্যাকেজ"
        verbose_name_plural = "প্যাকেজ"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def get_absolute_url(self):
        return reverse("catalog:package_detail", args=[self.slug])

    def items_with_price(self):
        """প্রতিটি টেস্ট ও এই প্যাকেজের ল্যাবে তার দাম।"""
        prices = {p.service_id: p for p in LabPrice.objects.filter(lab=self.lab, service__in=self.services.all())}
        return [(s, prices.get(s.id)) for s in self.services.all()]

    def for_card(self):
        """কার্ডের জন্য একবারে হিসাব করে রাখে: tests, tubes, regular, now, saving, days।"""
        self.tests = list(self.services.all())
        self.tubes = list(dict.fromkeys(s.sample_tube for s in self.tests if s.sample_tube))
        self.regular, self.now = self.regular_price, self.price
        self.saving = self.regular - self.now
        self.days = max([s.report_days for s in self.tests], default=1)
        return self

    @property
    def regular_price(self):
        total = LabPrice.objects.filter(lab=self.lab, service__in=self.services.all()).aggregate(
            t=models.Sum("price"))["t"]
        return total or Decimal("0")

    @property
    def price(self):
        return (self.regular_price * (100 - self.discount_percentage) / 100).quantize(Decimal("1"))


class Banner(TimeStampedModel):
    class Target(models.TextChoices):
        SAME = "_self", "একই ট্যাবে"
        NEW = "_blank", "নতুন ট্যাবে"

    title = models.CharField("শিরোনাম", max_length=150, unique=True)
    description = models.CharField("বিবরণ", max_length=300, blank=True)
    image = models.ImageField("ছবি", upload_to="banners/", blank=True)
    link = models.CharField("লিংক", max_length=300, blank=True)
    target = models.CharField("লিংক খুলবে", max_length=10, choices=Target.choices, default=Target.SAME)
    sort_order = models.PositiveSmallIntegerField("ক্রম", default=0)
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.ACTIVE)

    objects = ActiveQuerySet.as_manager()

    class Meta:
        ordering = ["sort_order", "-created_at"]
        verbose_name = "ব্যানার"
        verbose_name_plural = "ব্যানার"

    def __str__(self):
        return self.title
