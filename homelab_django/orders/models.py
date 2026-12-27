from decimal import Decimal

from django.conf import settings
from django.db import models, transaction
from django.utils import timezone

from core.models import PaymentMethod, TimeStampedModel
from core.storage import private_storage


class TimeSlot(models.TextChoices):
    S8 = "8am-10am", "সকাল ৮টা - ১০টা"
    S10 = "10am-12pm", "সকাল ১০টা - দুপুর ১২টা"
    S12 = "12pm-2pm", "দুপুর ১২টা - ২টা"
    S14 = "2pm-4pm", "দুপুর ২টা - বিকাল ৪টা"
    S16 = "4pm-6pm", "বিকাল ৪টা - সন্ধ্যা ৬টা"
    S18 = "6pm-8pm", "সন্ধ্যা ৬টা - রাত ৮টা"


class OrderStatus(models.TextChoices):
    PENDING = "pending", "অপেক্ষমাণ"
    CONFIRMED = "confirmed", "নিশ্চিত"
    ASSIGNED = "assigned-provider", "সংগ্রহকারী নির্ধারিত"
    COLLECTED = "sample-collected", "স্যাম্পল সংগৃহীত"
    PROCESSING = "processing", "ল্যাবে প্রক্রিয়াধীন"
    REPORT_DELIVERED = "report-delivered", "রিপোর্ট পাঠানো হয়েছে"
    COMPLETE = "complete", "সম্পন্ন"
    CANCELED = "canceled", "বাতিল"


class Coupon(TimeStampedModel):
    class Type(models.TextChoices):
        FLAT = "flat", "নির্দিষ্ট টাকা"
        PERCENT = "percent", "শতাংশ"

    code = models.CharField("কোড", max_length=40, unique=True)
    description = models.CharField("বিবরণ", max_length=255, blank=True)
    type = models.CharField("ধরন", max_length=10, choices=Type.choices, default=Type.PERCENT)
    value = models.DecimalField("মান", max_digits=10, decimal_places=2)
    max_discount = models.DecimalField("সর্বোচ্চ ছাড় (৳)", max_digits=10, decimal_places=2, null=True, blank=True)
    min_order_amount = models.DecimalField("ন্যূনতম অর্ডার (৳)", max_digits=10, decimal_places=2, default=0)
    is_active = models.BooleanField("সক্রিয়", default=True)
    valid_from = models.DateTimeField("শুরু", null=True, blank=True)
    valid_to = models.DateTimeField("শেষ", null=True, blank=True)
    global_limit = models.PositiveIntegerField("মোট ব্যবহারের সীমা", default=0, help_text="০ = সীমাহীন")
    user_limit = models.PositiveIntegerField("প্রতি ব্যবহারকারীর সীমা", default=1)
    target_users = models.ManyToManyField(settings.AUTH_USER_MODEL, blank=True, related_name="+",
                                          verbose_name="নির্দিষ্ট ব্যবহারকারী", help_text="খালি = সবার জন্য")

    class Meta:
        verbose_name = "কুপন"
        verbose_name_plural = "কুপন"

    def __str__(self):
        return self.code

    def discount_for(self, amount):
        amount = Decimal(amount)
        if self.type == self.Type.FLAT:
            d = self.value
        else:
            d = amount * self.value / 100
            if self.max_discount:
                d = min(d, self.max_discount)
        return min(d, amount).quantize(Decimal("1"))


class CouponUsage(models.Model):
    coupon = models.ForeignKey(Coupon, on_delete=models.CASCADE, related_name="usages")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True)
    order = models.ForeignKey("Order", on_delete=models.CASCADE, null=True, blank=True)
    used_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "কুপন ব্যবহার"
        verbose_name_plural = "কুপন ব্যবহার"


class Order(TimeStampedModel):
    """একটি হোম-কালেকশন অর্ডার। রোগীর তথ্য সরাসরি এই টেবিলেই থাকে
    (রোগী নিজে অ্যাকাউন্ট খুলুক বা না খুলুক, যেমন ফোন-কলের অর্ডার)।
    """

    class Source(models.TextChoices):
        ONLINE = "online", "অনলাইন"
        ON_CALL = "on-call", "ফোন কল"

    class Type(models.TextChoices):
        REGULAR = "regular", "সাধারণ"
        PACKAGE = "package", "প্যাকেজ"

    class ReportMode(models.TextChoices):
        HARD = "hard-copy", "হার্ড কপি"
        SOFT = "soft-copy", "সফট কপি"
        BOTH = "both", "দুটোই"

    class PaymentStatus(models.TextChoices):
        PAID = "paid", "পরিশোধিত"
        UNPAID = "unpaid", "অপরিশোধিত"
        PARTIAL = "partial-paid", "আংশিক"
        DISCOUNT_PAID = "discount-paid", "ছাড়সহ পরিশোধিত"
        CANCELED = "canceled", "বাতিল"
        FREE = "free", "ফ্রি"

    class PaidUnpaid(models.TextChoices):
        PAID = "paid", "পরিশোধিত"
        UNPAID = "unpaid", "অপরিশোধিত"

    class DispatchStatus(models.TextChoices):
        PENDING = "pending", "বাকি"
        DISPATCHED = "dispatched", "পাঠানো হয়েছে"

    class Gender(models.TextChoices):
        MALE = "male", "পুরুষ"
        FEMALE = "female", "নারী"
        OTHER = "other", "অন্যান্য"

    order_id = models.CharField("অর্ডার আইডি", max_length=20, unique=True, editable=False)
    source = models.CharField("উৎস", max_length=10, choices=Source.choices, default=Source.ONLINE)
    type = models.CharField("ধরন", max_length=10, choices=Type.choices, default=Type.REGULAR)
    report_mode = models.CharField("রিপোর্ট", max_length=10, choices=ReportMode.choices, default=ReportMode.BOTH)
    lab = models.ForeignKey("catalog.Lab", on_delete=models.PROTECT, related_name="orders", verbose_name="ল্যাব")
    package = models.ForeignKey("catalog.Package", on_delete=models.SET_NULL, null=True, blank=True,
                                related_name="orders", verbose_name="প্যাকেজ")
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
                                 related_name="orders", verbose_name="গ্রাহকের অ্যাকাউন্ট")

    # রোগীর তথ্য
    patient_name = models.CharField("রোগীর নাম", max_length=150)
    age_years = models.PositiveSmallIntegerField("বয়স (বছর)", default=0)
    age_months = models.PositiveSmallIntegerField("বয়স (মাস)", default=0)
    age_days = models.PositiveSmallIntegerField("বয়স (দিন)", default=0)
    gender = models.CharField("লিঙ্গ", max_length=10, choices=Gender.choices, blank=True)
    contact_no = models.CharField("মোবাইল", max_length=20, db_index=True)
    email = models.EmailField("ইমেইল", blank=True)
    district = models.ForeignKey("locations.District", on_delete=models.SET_NULL, null=True, blank=True,
                                 verbose_name="জেলা")
    thana = models.ForeignKey("locations.Thana", on_delete=models.SET_NULL, null=True, blank=True,
                              verbose_name="থানা")
    address = models.TextField("ঠিকানা")

    # হিসাব (সব টাকা)
    subtotal = models.DecimalField("সাবটোটাল", max_digits=10, decimal_places=2, default=0)
    discount_amount = models.DecimalField("ছাড়", max_digits=10, decimal_places=2, default=0)
    discount_percent = models.DecimalField("ছাড় (%)", max_digits=5, decimal_places=2, default=0)
    collection_charge = models.DecimalField("কালেকশন চার্জ", max_digits=10, decimal_places=2, default=0)
    material_cost = models.DecimalField("ম্যাটেরিয়াল খরচ", max_digits=10, decimal_places=2, default=0)
    total = models.DecimalField("মোট", max_digits=10, decimal_places=2, default=0)
    received_amount = models.DecimalField("জমা", max_digits=10, decimal_places=2, default=0)
    due = models.DecimalField("বকেয়া", max_digits=10, decimal_places=2, default=0)
    refund_amount = models.DecimalField("রিফান্ড", max_digits=10, decimal_places=2, default=0)
    coupon = models.ForeignKey(Coupon, on_delete=models.SET_NULL, null=True, blank=True, verbose_name="কুপন")

    # অবস্থা
    status = models.CharField("অবস্থা", max_length=20, choices=OrderStatus.choices, default=OrderStatus.PENDING)
    payment_status = models.CharField("পেমেন্ট", max_length=20, choices=PaymentStatus.choices,
                                      default=PaymentStatus.UNPAID)
    report_dispatch_status = models.CharField("রিপোর্ট ডিসপ্যাচ", max_length=12, choices=DispatchStatus.choices,
                                              default=DispatchStatus.PENDING)
    commission_status = models.CharField("কমিশন", max_length=10, choices=PaidUnpaid.choices,
                                         default=PaidUnpaid.UNPAID)
    lab_bill_status = models.CharField("ল্যাব বিল", max_length=10, choices=PaidUnpaid.choices,
                                       default=PaidUnpaid.UNPAID)

    sample_collection_date = models.DateField("স্যাম্পল সংগ্রহের তারিখ", null=True, blank=True)
    time_slot = models.CharField("সময়", max_length=12, choices=TimeSlot.choices, blank=True)
    referred_by = models.CharField("রেফার করেছেন", max_length=150, blank=True)
    note = models.TextField("নোট", blank=True)
    refund_note = models.TextField("রিফান্ড নোট", blank=True)
    refund_approved_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True,
                                           blank=True, related_name="+", verbose_name="রিফান্ড অনুমোদন")
    rating = models.PositiveSmallIntegerField("রেটিং", default=0)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "অর্ডার"
        verbose_name_plural = "অর্ডার"

    def __str__(self):
        return f"#{self.order_id} - {self.patient_name}"

    @staticmethod
    def next_order_id():
        """পুরনো নিয়মেই: বছরের শেষ দুই অঙ্ক + ৬ অঙ্কের ক্রমিক, যেমন 26000001।"""
        prefix = timezone.localdate().strftime("%y")
        last = Order.objects.filter(order_id__startswith=prefix).order_by("-order_id").values_list(
            "order_id", flat=True).first()
        return str(int(last) + 1) if last else f"{prefix}000001"

    def save(self, *args, **kwargs):
        if not self.order_id:
            with transaction.atomic():
                self.order_id = self.next_order_id()
                return super().save(*args, **kwargs)
        return super().save(*args, **kwargs)

    def recalculate(self):
        """আইটেম, পেমেন্ট ও রিফান্ড থেকে টাকার হিসাব আবার করে।"""
        self.subtotal = sum((i.price for i in self.items.all()), Decimal("0"))
        self.total = self.subtotal - self.discount_amount + self.collection_charge + self.material_cost
        paid = sum((p.amount for p in self.payments.all()), Decimal("0"))
        self.refund_amount = sum((r.amount for r in self.refunds.all()), Decimal("0"))
        self.received_amount = paid
        self.due = max(self.total - paid, Decimal("0"))
        if self.status == OrderStatus.CANCELED:
            self.payment_status = self.PaymentStatus.CANCELED
        elif self.total == 0:
            self.payment_status = self.PaymentStatus.FREE
        elif self.due == 0:
            self.payment_status = self.PaymentStatus.PAID
        elif paid > 0:
            self.payment_status = self.PaymentStatus.PARTIAL
        else:
            self.payment_status = self.PaymentStatus.UNPAID


class OrderItem(TimeStampedModel):
    class ReportStatus(models.TextChoices):
        READY = "ready", "প্রস্তুত"
        NOT_READY = "not-ready", "প্রস্তুত নয়"
        CANCELED = "canceled", "বাতিল"

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    service = models.ForeignKey("catalog.Service", on_delete=models.PROTECT, verbose_name="টেস্ট")
    price = models.DecimalField("দাম", max_digits=10, decimal_places=2)
    b2b_price = models.DecimalField("ল্যাবের দাম (B2B)", max_digits=10, decimal_places=2, default=0,
                                    help_text="অর্ডারের সময়ের B2B দাম, মার্জিন হিসাবের জন্য")
    status = models.CharField("অবস্থা", max_length=20, choices=OrderStatus.choices, default=OrderStatus.PENDING)
    report_status = models.CharField("রিপোর্ট", max_length=10, choices=ReportStatus.choices,
                                     default=ReportStatus.NOT_READY)

    class Meta:
        verbose_name = "অর্ডার আইটেম"
        verbose_name_plural = "অর্ডার আইটেম"

    def __str__(self):
        return f"{self.service} ({self.order.order_id})"


class Payment(TimeStampedModel):
    class Type(models.TextChoices):
        NEW = "new", "নতুন"
        DUE = "due", "বকেয়া আদায়"

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="payments")
    amount = models.DecimalField("টাকা", max_digits=10, decimal_places=2)
    discount_amount = models.DecimalField("ছাড়", max_digits=10, decimal_places=2, default=0)
    discount_percent = models.DecimalField("ছাড় (%)", max_digits=5, decimal_places=2, default=0)
    method = models.CharField("মাধ্যম", max_length=20, choices=PaymentMethod.choices, default=PaymentMethod.CASH)
    type = models.CharField("ধরন", max_length=5, choices=Type.choices, default=Type.NEW)
    note = models.CharField("নোট", max_length=255, blank=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "পেমেন্ট"
        verbose_name_plural = "পেমেন্ট"

    def __str__(self):
        return f"৳{self.amount} ({self.order.order_id})"


class Refund(TimeStampedModel):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="refunds")
    amount = models.DecimalField("টাকা", max_digits=10, decimal_places=2)
    method = models.CharField("মাধ্যম", max_length=20, choices=PaymentMethod.choices, default=PaymentMethod.CASH)
    note = models.CharField("নোট", max_length=255, blank=True)

    class Meta:
        verbose_name = "রিফান্ড"
        verbose_name_plural = "রিফান্ড"


class ProviderAssignment(TimeStampedModel):
    """কোন স্যাম্পল সংগ্রহকারী (provider) কোন অর্ডারে যাবেন (পুরনো `assignedproviders`)।"""

    class Status(models.TextChoices):
        PENDING = "pending", "অপেক্ষমাণ"
        CONFIRMED = "confirmed", "নিশ্চিত"
        COMPLETED = "completed", "সম্পন্ন"
        CANCELED = "canceled", "বাতিল"

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="assignments")
    provider = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="assignments",
                                 limit_choices_to={"role": "provider"}, verbose_name="সংগ্রহকারী")
    scheduled_date = models.DateField("তারিখ")
    time_slot = models.CharField("সময়", max_length=12, choices=TimeSlot.choices, blank=True)
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.PENDING)
    completed_at = models.DateTimeField("সম্পন্নের সময়", null=True, blank=True)
    cancellation_reason = models.CharField("বাতিলের কারণ", max_length=255, blank=True)
    canceled_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
                                    related_name="+")
    # সংগ্রহকারীর পারিশ্রমিক
    amount = models.DecimalField("পারিশ্রমিক", max_digits=10, decimal_places=2, default=0)
    is_paid = models.BooleanField("পরিশোধিত", default=False)
    paid_at = models.DateTimeField("পরিশোধের সময়", null=True, blank=True)
    paid_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
                                related_name="+")

    class Meta:
        ordering = ["-scheduled_date"]
        verbose_name = "সংগ্রহকারী নির্ধারণ"
        verbose_name_plural = "সংগ্রহকারী নির্ধারণ"

    def __str__(self):
        return f"{self.order.order_id}: {self.provider.name}"


class Prescription(TimeStampedModel):
    """গ্রাহক প্রেসক্রিপশনের ছবি দেন, টিম ফোন করে অর্ডার নেয়। ৯০ দিন পর মুছে যায়।"""

    class Status(models.TextChoices):
        PENDING = "pending", "অপেক্ষমাণ"
        RESOLVED = "resolved", "সমাধান হয়েছে"

    name = models.CharField("নাম", max_length=150)
    contact_no = models.CharField("মোবাইল", max_length=20)
    image = models.FileField("প্রেসক্রিপশন", upload_to="prescriptions/%Y/%m/", storage=private_storage)
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
                                 related_name="prescriptions")
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.PENDING)
    resolved_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
                                    related_name="+")

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "প্রেসক্রিপশন"
        verbose_name_plural = "প্রেসক্রিপশন"

    def __str__(self):
        return f"{self.name} ({self.contact_no})"


class Rating(TimeStampedModel):
    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name="feedback")
    rating = models.PositiveSmallIntegerField("রেটিং (১-৫)")
    message = models.TextField("মতামত", blank=True)
    is_visible = models.BooleanField("সাইটে দেখাবে", default=True)

    class Meta:
        verbose_name = "রেটিং ও মতামত"
        verbose_name_plural = "রেটিং ও মতামত"
