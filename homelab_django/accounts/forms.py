import re

from django import forms
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.auth.password_validation import validate_password

from .models import User

PHONE_RE = re.compile(r"^01[3-9]\d{8}$")


def latin_digits(value):
    """বাংলা কিবোর্ডে লেখা ০১২৩ থেকে 0123।"""
    return (value or "").translate(str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789"))


def normalize_phone(value):
    """+8801711..., 8801711..., 01711-..., ০১৭১১... সব রূপকে 01711XXXXXX বানায়।"""
    digits = re.sub(r"\D", "", latin_digits(value))
    if digits.startswith("880"):
        digits = digits[2:]
    return digits


class PhoneField(forms.CharField):
    def __init__(self, **kwargs):
        kwargs.setdefault("label", "মোবাইল নম্বর")
        kwargs.setdefault("max_length", 20)
        kwargs.setdefault("widget", forms.TextInput(attrs={"inputmode": "tel", "placeholder": "01XXXXXXXXX",
                                                           "autocomplete": "tel"}))
        super().__init__(**kwargs)

    def clean(self, value):
        value = normalize_phone(super().clean(value))
        if not PHONE_RE.match(value):
            raise forms.ValidationError("সঠিক মোবাইল নম্বর দিন, যেমন 01712345678")
        return value


class PhoneLoginForm(AuthenticationForm):
    """Django-র লগইন ফর্ম, শুধু লেবেলগুলো বাংলায় আর username ঘরে ফোন নম্বর।"""

    username = PhoneField(widget=forms.TextInput(attrs={"autofocus": True, "inputmode": "tel",
                                                        "placeholder": "01XXXXXXXXX", "autocomplete": "username"}))
    password = forms.CharField(label="পাসওয়ার্ড", strip=False,
                               widget=forms.PasswordInput(attrs={"autocomplete": "current-password"}))

    error_messages = {
        "invalid_login": "মোবাইল নম্বর বা পাসওয়ার্ড সঠিক নয়।",
        "inactive": "এই অ্যাকাউন্টটি নিষ্ক্রিয়।",
    }


class SignupStartForm(forms.Form):
    name = forms.CharField(label="আপনার নাম", max_length=150,
                           widget=forms.TextInput(attrs={"autocomplete": "name"}))
    phone = PhoneField()

    def clean_phone(self):
        phone = self.cleaned_data["phone"]
        if User.objects.filter(phone=phone).exists():
            raise forms.ValidationError("এই নম্বরে আগেই অ্যাকাউন্ট আছে। লগইন করুন বা পাসওয়ার্ড রিসেট করুন।")
        return phone


class ResetStartForm(forms.Form):
    phone = PhoneField()

    def clean_phone(self):
        phone = self.cleaned_data["phone"]
        if not User.objects.filter(phone=phone).exists():
            raise forms.ValidationError("এই নম্বরে কোনো অ্যাকাউন্ট পাওয়া যায়নি।")
        return phone


class OTPPasswordForm(forms.Form):
    """OTP কোড + নতুন পাসওয়ার্ড (সাইনআপ ও রিসেট দুই জায়গাতেই)।"""

    code = forms.CharField(label="SMS-এ পাওয়া ৬ অঙ্কের কোড", max_length=6, min_length=6,
                           widget=forms.TextInput(attrs={"inputmode": "numeric", "autocomplete": "one-time-code",
                                                         "autofocus": True}))
    password1 = forms.CharField(label="পাসওয়ার্ড দিন", strip=False,
                                widget=forms.PasswordInput(attrs={"autocomplete": "new-password"}))
    password2 = forms.CharField(label="আবার পাসওয়ার্ড দিন", strip=False,
                                widget=forms.PasswordInput(attrs={"autocomplete": "new-password"}))

    def clean_code(self):
        return latin_digits(self.cleaned_data["code"])

    def clean(self):
        data = super().clean()
        p1, p2 = data.get("password1"), data.get("password2")
        if p1 and p2 and p1 != p2:
            self.add_error("password2", "দুটি পাসওয়ার্ড মিলছে না।")
        elif p1:
            try:
                validate_password(p1)
            except forms.ValidationError as e:
                self.add_error("password1", e)
        return data


class ProfileForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ["name", "email", "date_of_birth", "gender", "address"]
        widgets = {
            "date_of_birth": forms.DateInput(attrs={"type": "date"}),
            "address": forms.Textarea(attrs={"rows": 3}),
        }
