from datetime import datetime, timedelta

from django import forms
from django.core.validators import FileExtensionValidator
from django.utils import timezone

from accounts.forms import PhoneField, latin_digits
from core.uploads import validate_upload
from locations.models import Thana

from .models import Order, Prescription, TimeSlot

SLOT_START_HOUR = {"8am-10am": 8, "10am-12pm": 10, "12pm-2pm": 12, "2pm-4pm": 14, "4pm-6pm": 16, "6pm-8pm": 18}
MAX_UPLOAD_MB = 5


def slot_available(date, slot, now=None):
    """আজকের জন্য শুধু সেই স্লট, যেটা এখন থেকে কমপক্ষে ২ ঘণ্টা পরে শুরু (পুরনো সাইটের নিয়ম)।"""
    now = now or timezone.localtime()
    if date != now.date():
        return True
    return SLOT_START_HOUR[slot] >= now.hour + 2


class CheckoutForm(forms.ModelForm):
    contact_no = PhoneField(label="রোগীর মোবাইল")
    thana = forms.ModelChoiceField(label="থানা/এলাকা", queryset=Thana.objects.none(),
                                   empty_label="এলাকা বেছে নিন")
    report_mode = forms.ChoiceField(label="রিপোর্ট কীভাবে চান", choices=[
        (Order.ReportMode.SOFT, "শুধু অনলাইনে (সফট কপি)"),
        (Order.ReportMode.BOTH, "অনলাইনে + হাতে হার্ড কপি (অতিরিক্ত চার্জ)"),
    ], widget=forms.RadioSelect, initial=Order.ReportMode.SOFT)
    coupon_code = forms.CharField(label="কুপন কোড (থাকলে)", required=False, max_length=40)

    class Meta:
        model = Order
        fields = ["patient_name", "age_years", "gender", "contact_no", "email", "thana", "address",
                  "sample_collection_date", "time_slot", "report_mode", "referred_by", "note"]
        widgets = {
            "sample_collection_date": forms.DateInput(format="%Y-%m-%d", attrs={"type": "date"}),
            "address": forms.Textarea(attrs={"rows": 2, "placeholder": "বাসা/রোড/ফ্ল্যাট নম্বর, কাছাকাছি চেনা জায়গা"}),
            "note": forms.Textarea(attrs={"rows": 2}),
        }
        labels = {"note": "বিশেষ কিছু জানাতে চাইলে", "referred_by": "কেউ রেফার করলে তার নাম/নম্বর"}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["thana"].queryset = Thana.objects.filter(is_serviceable=True).select_related("district")
        self.fields["time_slot"].required = True
        self.fields["time_slot"].choices = TimeSlot.choices
        self.fields["sample_collection_date"].required = True
        self.fields["gender"].required = True
        today = timezone.localdate()
        self.fields["sample_collection_date"].widget.attrs.update(
            {"min": today.isoformat(), "max": (today + timedelta(days=30)).isoformat()})

    def clean(self):
        data = super().clean()
        date, slot = data.get("sample_collection_date"), data.get("time_slot")
        today = timezone.localdate()
        if date:
            if date < today or date > today + timedelta(days=30):
                self.add_error("sample_collection_date", "আজ থেকে ৩০ দিনের মধ্যে একটি তারিখ দিন।")
            elif slot and not slot_available(date, slot):
                self.add_error("time_slot", "আজকের জন্য এই সময়টা আর পাওয়া যাবে না। পরের কোনো সময় বেছে নিন।")
        return data


class PrescriptionForm(forms.ModelForm):
    contact_no = PhoneField()

    class Meta:
        model = Prescription
        fields = ["name", "contact_no", "image"]
        labels = {"image": "প্রেসক্রিপশনের ছবি বা PDF", "name": "আপনার নাম"}
        widgets = {"name": forms.TextInput(attrs={"autocomplete": "name"}), "image": forms.FileInput}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["image"].validators += [
            FileExtensionValidator(["jpg", "jpeg", "png", "webp", "pdf"]), validate_upload]
        self.fields["image"].widget.attrs["accept"] = "image/*,application/pdf"

    def clean_image(self):
        f = self.cleaned_data["image"]
        if f and f.size > MAX_UPLOAD_MB * 1024 * 1024:
            raise forms.ValidationError(f"ফাইল {MAX_UPLOAD_MB} MB-এর বেশি হতে পারবে না।")
        return f


class TrackOrderForm(forms.Form):
    order_id = forms.CharField(label="অর্ডার আইডি", max_length=20, widget=forms.TextInput(
        attrs={"inputmode": "numeric", "placeholder": "26000123", "autocomplete": "off"}))
    contact_no = PhoneField(label="অর্ডারের মোবাইল নম্বর")

    def clean_order_id(self):
        return latin_digits(self.cleaned_data["order_id"]).strip(" #")
