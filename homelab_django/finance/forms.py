from django import forms
from django.utils import timezone

from catalog.models import Lab, Service
from core.models import Status

from .models import Expense, ExpenseCategory


class DateRangeForm(forms.Form):
    start = forms.DateField(label="শুরু", widget=forms.DateInput(format="%Y-%m-%d", attrs={"type": "date"}))
    end = forms.DateField(label="শেষ", widget=forms.DateInput(format="%Y-%m-%d", attrs={"type": "date"}))

    def __init__(self, data=None, *args, **kwargs):
        today = timezone.localdate()
        defaults = {"start": today.replace(day=1).isoformat(), "end": today.isoformat()}
        if data is not None:
            data = {**defaults, **{k: v for k, v in data.items() if v}}
        super().__init__(data if data is not None else defaults, *args, **kwargs)

    def clean(self):
        d = super().clean()
        if any(d.get(k) and not 2000 <= d[k].year <= 2100 for k in ("start", "end")):
            raise forms.ValidationError("তারিখের বছরটি ঠিক নেই।")
        if d.get("start") and d.get("end") and d["start"] > d["end"]:
            raise forms.ValidationError("শুরুর তারিখ শেষের তারিখের পরে হতে পারে না।")
        return d

    def dates(self):
        """বৈধ হলে (start, end), না হলে এই মাস।"""
        if self.is_valid():
            return self.cleaned_data["start"], self.cleaned_data["end"]
        today = timezone.localdate()
        return today.replace(day=1), today


class ServicePickForm(forms.Form):
    service = forms.ModelChoiceField(label="টেস্ট", queryset=Service.objects.order_by("name"), required=False,
                                     widget=forms.Select(attrs={"data-filterable": "1"}))


class LabFilterForm(forms.Form):
    q = forms.CharField(label="খুঁজুন", required=False,
                        widget=forms.TextInput(attrs={"placeholder": "অর্ডার আইডি, নাম বা মোবাইল"}))
    lab = forms.ModelChoiceField(label="ল্যাব", queryset=Lab.objects.all(), required=False, empty_label="সব ল্যাব")


class AmountForm(forms.Form):
    amount = forms.DecimalField(label="টাকা", min_value=0, max_digits=10, decimal_places=2)
    note = forms.CharField(label="নোট", required=False, max_length=255)


class ExpenseForm(forms.ModelForm):
    class Meta:
        model = Expense
        fields = ["expense_date", "category", "amount", "description"]
        widgets = {"expense_date": forms.DateInput(format="%Y-%m-%d", attrs={"type": "date"})}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["category"].queryset = ExpenseCategory.objects.filter(status=Status.ACTIVE)

    def clean_amount(self):
        amount = self.cleaned_data["amount"]
        if amount <= 0:
            raise forms.ValidationError("টাকার পরিমাণ দিন।")
        return amount
