from django import forms
from django.utils import timezone

from accounts.forms import PhoneField
from accounts.models import User
from catalog.models import Lab, Package, Service
from core.models import PaymentMethod, Status
from orders.forms import CheckoutForm
from orders.models import OrderStatus, TimeSlot


class OrderFilterForm(forms.Form):
    q = forms.CharField(label="খুঁজুন", required=False,
                        widget=forms.TextInput(attrs={"placeholder": "অর্ডার আইডি, নাম বা মোবাইল"}))
    status = forms.ChoiceField(label="অবস্থা", required=False, choices=[("", "সব অবস্থা")] + OrderStatus.choices)
    date = forms.DateField(label="সংগ্রহের তারিখ", required=False, widget=forms.DateInput(format="%Y-%m-%d", attrs={"type": "date"}))
    due = forms.BooleanField(label="শুধু বকেয়া", required=False)


class StatusForm(forms.Form):
    status = forms.ChoiceField(label="নতুন অবস্থা", choices=[c for c in OrderStatus.choices if c[0] != "canceled"])
    note = forms.CharField(label="নোট", required=False, max_length=255)


class CancelForm(forms.Form):
    reason = forms.CharField(label="বাতিলের কারণ", max_length=200)


class PaymentForm(forms.Form):
    amount = forms.DecimalField(label="টাকা", min_value=0, max_digits=10, decimal_places=2, initial=0)
    method = forms.ChoiceField(label="মাধ্যম", choices=PaymentMethod.choices)
    extra_discount = forms.DecimalField(label="অতিরিক্ত ছাড় (থাকলে)", min_value=0, max_digits=10, decimal_places=2,
                                        required=False, initial=0)
    note = forms.CharField(label="নোট", required=False, max_length=255, help_text="যেমন বিকাশ ট্রানজেকশন আইডি")


class RefundForm(forms.Form):
    amount = forms.DecimalField(label="টাকা", min_value=1, max_digits=10, decimal_places=2)
    method = forms.ChoiceField(label="মাধ্যম", choices=PaymentMethod.choices)
    note = forms.CharField(label="কারণ", required=False, max_length=255)


class AssignForm(forms.Form):
    provider = forms.ModelChoiceField(label="সংগ্রহকারী", queryset=User.objects.none())
    date = forms.DateField(label="তারিখ", widget=forms.DateInput(format="%Y-%m-%d", attrs={"type": "date"}))
    time_slot = forms.ChoiceField(label="সময়", choices=TimeSlot.choices)
    amount = forms.DecimalField(label="সংগ্রহকারীর পারিশ্রমিক (৳)", min_value=0, max_digits=10, decimal_places=2, initial=0,
                                required=False)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["provider"].queryset = User.objects.filter(role=User.Role.PROVIDER, status=Status.ACTIVE)


class StaffOrderForm(CheckoutForm):
    """ফোনে পাওয়া অর্ডার। গ্রাহকের চেকআউট ফর্মের সব ঘর, সাথে ল্যাব, টেস্ট ও চার্জ।"""

    lab = forms.ModelChoiceField(label="ল্যাব", queryset=Lab.objects.filter(status=Status.ACTIVE))
    services = forms.ModelMultipleChoiceField(
        label="টেস্টসমূহ", required=False, queryset=Service.objects.active().order_by("name"),
        widget=forms.SelectMultiple(attrs={"size": 12, "data-filterable": "1"}))
    package = forms.ModelChoiceField(label="প্যাকেজ (থাকলে)", required=False, queryset=Package.objects.active())
    collection_charge = forms.DecimalField(label="কালেকশন চার্জ", min_value=0, max_digits=10, decimal_places=2)
    material_cost = forms.DecimalField(label="ম্যাটেরিয়াল খরচ", min_value=0, max_digits=10, decimal_places=2)
    extra_discount = forms.DecimalField(label="ছাড় (৳)", min_value=0, max_digits=10, decimal_places=2, initial=0, required=False)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["sample_collection_date"].widget.attrs.pop("min", None)
        self.fields["sample_collection_date"].initial = timezone.localdate()

    def clean(self):
        data = forms.ModelForm.clean(self)  # অতীত স্লটের নিয়ম স্টাফের জন্য প্রযোজ্য নয়
        if not data.get("services") and not data.get("package"):
            raise forms.ValidationError("অন্তত একটি টেস্ট বা প্যাকেজ বেছে নিন।")
        pkg, lab = data.get("package"), data.get("lab")
        if pkg and lab and pkg.lab_id != lab.pk:
            self.add_error("package", f"এই প্যাকেজটি {pkg.lab} ল্যাবের।")
        return data
