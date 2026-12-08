from django.db import models

from core.models import TimeStampedModel
from core.storage import private_storage


class Report(TimeStampedModel):
    """ল্যাব থেকে পাওয়া রিপোর্ট (সাধারণত PDF)। এক অর্ডারে একাধিক রিপোর্ট হতে পারে।"""

    order = models.ForeignKey("orders.Order", on_delete=models.CASCADE, related_name="reports")
    services = models.ManyToManyField("catalog.Service", blank=True, verbose_name="কোন টেস্টের রিপোর্ট")
    file = models.FileField("রিপোর্ট ফাইল", upload_to="reports/%Y/%m/", storage=private_storage, blank=True)
    file_removed_at = models.DateTimeField("ফাইল মুছে ফেলা হয়েছে", null=True, blank=True,
                                           help_text="নির্দিষ্ট দিন পর cleanup_files ফাইলটি মুছে দেয়, রেকর্ড থেকে যায়")

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "রিপোর্ট"
        verbose_name_plural = "রিপোর্ট"

    def __str__(self):
        return f"Report #{self.order.order_id}"

    @property
    def filename(self):
        return self.file.name.rsplit("/", 1)[-1] if self.file else ""

    @property
    def available(self):
        return bool(self.file) and not self.file_removed_at


class ReportDispatch(TimeStampedModel):
    class Method(models.TextChoices):
        SMS = "sms", "SMS লিংক"
        EMAIL = "email", "ইমেইল"
        WHATSAPP = "whatsapp", "হোয়াটসঅ্যাপ"
        HAND = "hand", "হাতে হাতে (হার্ড কপি)"
        COURIER = "courier", "কুরিয়ার"

    order = models.ForeignKey("orders.Order", on_delete=models.CASCADE, related_name="dispatches")
    delivery_method = models.CharField("কীভাবে পাঠানো হলো", max_length=20, choices=Method.choices)
    note = models.CharField("নোট", max_length=255, blank=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "রিপোর্ট ডিসপ্যাচ"
        verbose_name_plural = "রিপোর্ট ডিসপ্যাচ"

    def __str__(self):
        return f"{self.order.order_id}: {self.get_delivery_method_display()}"
