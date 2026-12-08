from django.db import models

from core.models import Status, TimeStampedModel


class SMSDraft(TimeStampedModel):
    """বারবার পাঠানো যায় এমন SMS-এর খসড়া।"""

    title = models.CharField("শিরোনাম", max_length=100)
    message = models.TextField("বার্তা")
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        verbose_name = "SMS খসড়া"
        verbose_name_plural = "SMS খসড়া"

    def __str__(self):
        return self.title


class SMSLog(TimeStampedModel):
    """কোন নম্বরগুলোতে কী SMS গেল, কতগুলো SMS খরচ হলো (পুরনো `sms`)।"""

    numbers = models.TextField("নম্বরসমূহ", help_text="কমা দিয়ে আলাদা")
    message = models.TextField("বার্তা")
    total_numbers = models.PositiveIntegerField("মোট নম্বর", default=0)
    sms_count = models.PositiveIntegerField("মোট SMS", default=0)
    is_success = models.BooleanField("সফল", default=True)
    note = models.CharField("নোট", max_length=255, blank=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "SMS ইতিহাস"
        verbose_name_plural = "SMS ইতিহাস"
