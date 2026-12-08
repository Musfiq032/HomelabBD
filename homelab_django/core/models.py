from django.conf import settings
from django.db import models


class TimeStampedModel(models.Model):
    """প্রায় সব টেবিলে লাগে: কবে তৈরি/বদলানো হলো, কে করল।

    abstract = True মানে এর নিজের কোনো টেবিল হবে না; অন্য মডেল এটা "inherit" করে
    এই কলামগুলো পায় (পুরনো Mongoose স্কিমার createdBy/updatedBy/timestamps-এর মতো)।
    """

    created_at = models.DateTimeField("তৈরির সময়", auto_now_add=True)
    updated_at = models.DateTimeField("আপডেটের সময়", auto_now=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="+", editable=False,
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="+", editable=False,
    )

    class Meta:
        abstract = True


class Status(models.TextChoices):
    ACTIVE = "active", "সক্রিয়"
    INACTIVE = "deactive", "নিষ্ক্রিয়"


class PaymentMethod(models.TextChoices):
    CASH = "cash", "নগদ"
    CARD = "card", "কার্ড"
    BKASH = "bkash", "বিকাশ"
    ROCKET = "rocket", "রকেট"
    MOBILE_BANKING = "mobile-banking", "অন্যান্য মোবাইল ব্যাংকিং"
    BANK = "bank", "ব্যাংক"
    CHECK = "check", "চেক"


class SiteSetting(TimeStampedModel):
    """যেকোনো কী-ভ্যালু সেটিং, যেমন "SMS active", "SMS limit"।"""

    name = models.CharField("নাম", max_length=100, unique=True)
    value = models.CharField("মান", max_length=255)
    description = models.TextField("বিবরণ", blank=True)
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        verbose_name = "সাইট সেটিং"
        verbose_name_plural = "সাইট সেটিংস"

    def __str__(self):
        return f"{self.name} = {self.value}"

    @classmethod
    def get(cls, name, default=None):
        row = cls.objects.filter(name=name, status=Status.ACTIVE).first()
        return row.value if row else default


class Notification(TimeStampedModel):
    class Audience(models.TextChoices):
        ALL = "all", "সবাই"
        ADMIN = "admin", "স্টাফ"
        USER = "user", "নির্দিষ্ট ব্যবহারকারী"

    message = models.CharField("বার্তা", max_length=500)
    link = models.CharField("লিংক", max_length=300, blank=True)
    audience = models.CharField("কারা দেখবে", max_length=10, choices=Audience.choices, default=Audience.ADMIN)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True,
        related_name="notifications",
    )
    is_read = models.BooleanField("পড়া হয়েছে", default=False)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "নোটিফিকেশন"
        verbose_name_plural = "নোটিফিকেশন"

    def __str__(self):
        return self.message
