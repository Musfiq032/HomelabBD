from django.db import models
from django.utils import timezone

from core.models import Status, TimeStampedModel


class ExpenseCategory(TimeStampedModel):
    name = models.CharField("নাম", max_length=100, unique=True)
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        ordering = ["name"]
        verbose_name = "খরচের ক্যাটাগরি"
        verbose_name_plural = "খরচের ক্যাটাগরি"

    def __str__(self):
        return self.name


class Expense(TimeStampedModel):
    category = models.ForeignKey(ExpenseCategory, on_delete=models.PROTECT, related_name="expenses",
                                 verbose_name="খাত")
    expense_date = models.DateField("তারিখ", default=timezone.localdate)
    amount = models.DecimalField("টাকা", max_digits=10, decimal_places=2)
    description = models.CharField("বিবরণ", max_length=255, blank=True)

    class Meta:
        ordering = ["-expense_date"]
        verbose_name = "খরচ"
        verbose_name_plural = "খরচ"

    def __str__(self):
        return f"{self.category}: ৳{self.amount}"


class LabBill(TimeStampedModel):
    """ল্যাবকে পরিশোধ করা B2B বিল (পুরনো `hospitalbills`)।"""

    lab = models.ForeignKey("catalog.Lab", on_delete=models.PROTECT, related_name="bills", verbose_name="ল্যাব")
    order = models.ForeignKey("orders.Order", on_delete=models.CASCADE, related_name="lab_bills")
    amount = models.DecimalField("টাকা", max_digits=10, decimal_places=2)
    note = models.CharField("নোট", max_length=255, blank=True)

    class Meta:
        verbose_name = "ল্যাব বিল"
        verbose_name_plural = "ল্যাব বিল"


class CommissionReceived(TimeStampedModel):
    """ল্যাব থেকে পাওয়া কমিশন (পুরনো `commissionreceiveds`)।"""

    lab = models.ForeignKey("catalog.Lab", on_delete=models.PROTECT, related_name="commissions",
                            verbose_name="ল্যাব")
    order = models.ForeignKey("orders.Order", on_delete=models.CASCADE, related_name="commissions")
    amount = models.DecimalField("টাকা", max_digits=10, decimal_places=2)
    note = models.CharField("নোট", max_length=255, blank=True)

    class Meta:
        verbose_name = "প্রাপ্ত কমিশন"
        verbose_name_plural = "প্রাপ্ত কমিশন"
