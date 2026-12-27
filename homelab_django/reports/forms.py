from django import forms
from django.core.validators import FileExtensionValidator

from catalog.models import Service
from core.uploads import validate_upload
from orders.models import OrderItem

from .models import ReportDispatch

MAX_REPORT_MB = 10


class ReportUploadForm(forms.Form):
    file = forms.FileField(label="রিপোর্ট ফাইল (PDF বা ছবি)",
                           validators=[FileExtensionValidator(["pdf", "jpg", "jpeg", "png", "webp"]), validate_upload],
                           widget=forms.ClearableFileInput(attrs={"accept": "application/pdf,image/*"}))
    services = forms.ModelMultipleChoiceField(label="এই ফাইলে কোন টেস্টের রিপোর্ট", queryset=Service.objects.none(),
                                              widget=forms.CheckboxSelectMultiple)

    def __init__(self, *args, order=None, **kwargs):
        super().__init__(*args, **kwargs)
        if order is not None:
            items = order.items.exclude(report_status=OrderItem.ReportStatus.CANCELED)
            self.fields["services"].queryset = Service.objects.filter(pk__in=items.values("service_id"))
            # যেগুলোর রিপোর্ট এখনো আসেনি সেগুলো আগে থেকে টিক দেওয়া
            self.fields["services"].initial = list(items.filter(
                report_status=OrderItem.ReportStatus.NOT_READY).values_list("service_id", flat=True))

    def clean_file(self):
        f = self.cleaned_data["file"]
        if f and f.size > MAX_REPORT_MB * 1024 * 1024:
            raise forms.ValidationError(f"ফাইল {MAX_REPORT_MB} MB-এর বেশি হতে পারবে না।")
        return f


class DispatchForm(forms.Form):
    method = forms.ChoiceField(label="কীভাবে পাঠালেন", choices=ReportDispatch.Method.choices)
    note = forms.CharField(label="নোট", required=False, max_length=255,
                           help_text="যেমন কুরিয়ারের ট্র্যাকিং নম্বর বা কার হাতে দিলেন")
    sms = forms.BooleanField(label="গ্রাহককে ডাউনলোডের লিংক SMS করুন", required=False, initial=True)
