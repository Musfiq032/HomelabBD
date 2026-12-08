from django.db import models

from core.models import TimeStampedModel


class Report(TimeStampedModel):
    """ল্যাব থেকে পাওয়া রিপোর্ট (সাধারণত PDF)। এক অর্ডারে একাধিক রিপোর্ট হতে পারে।"""

    order = models.ForeignKey("orders.Order", on_delete=models.CASCADE, related_name="reports")
    services = models.ManyToManyField("catalog.Service", blank=True, verbose_name="কোন টেস্টের রিপোর্ট")
    file = models.FileField("রিপোর্ট ফাইল", upload_to="reports/%Y/%m/")

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "রিপোর্ট"
        verbose_name_plural = "রিপোর্ট"

    def __str__(self):
        return f"Report #{self.order.order_id}"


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
        verbose_name = "রিপোর্ট ডিসপ্যাচ"
        verbose_name_plural = "রিপোর্ট ডিসপ্যাচ"
