from django import forms
from django.utils import timezone

from core.models import PaymentMethod, Status

from .models import BonusType

MONTHS = [(1, "জানুয়ারি"), (2, "ফেব্রুয়ারি"), (3, "মার্চ"), (4, "এপ্রিল"), (5, "মে"), (6, "জুন"), (7, "জুলাই"),
          (8, "আগস্ট"), (9, "সেপ্টেম্বর"), (10, "অক্টোবর"), (11, "নভেম্বর"), (12, "ডিসেম্বর")]
MONTH_NAMES = dict(MONTHS)


class MonthForm(forms.Form):
    month = forms.TypedChoiceField(label="মাস", choices=MONTHS, coerce=int)
    year = forms.IntegerField(label="বছর", min_value=2020, max_value=2100)

    def __init__(self, data=None, *args, **kwargs):
        today = timezone.localdate()
        defaults = {"month": str(today.month), "year": str(today.year)}
        data = {**defaults, **{k: v for k, v in (data or {}).items() if k in defaults and v}}
        super().__init__(data, *args, **kwargs)

    def value(self):
        if self.is_valid():
            return self.cleaned_data["month"], self.cleaned_data["year"]
        today = timezone.localdate()
        return today.month, today.year


class SalaryChangeForm(forms.Form):
    new_salary = forms.DecimalField(label="নতুন বেতন (৳)", min_value=0, max_digits=10, decimal_places=2)
    reason = forms.CharField(label="কারণ", required=False, max_length=255)


class BonusPickForm(forms.Form):
    bonus = forms.ModelChoiceField(label="বোনাস", queryset=BonusType.objects.filter(status=Status.ACTIVE),
                                   required=False, empty_label="বোনাস বেছে নিন")


class PayRowForm(forms.Form):
    """তালিকার প্রতিটি সারিতে থাকা ছোট ফর্ম।"""
    amount = forms.DecimalField(min_value=0, max_digits=10, decimal_places=2, required=False)
    deduction = forms.DecimalField(min_value=0, max_digits=10, decimal_places=2, required=False)
    method = forms.ChoiceField(choices=PaymentMethod.choices, initial=PaymentMethod.CASH)
    note = forms.CharField(required=False, max_length=255)
