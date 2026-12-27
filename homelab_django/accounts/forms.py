import re

from django import forms
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.auth.password_validation import validate_password
from django.utils import timezone

from core.http import client_ip
from core.mail import email_ready

from . import throttle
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


class LoginEmailField(forms.EmailField):
    def __init__(self, **kwargs):
        kwargs.setdefault("label", "ইমেইল")
        kwargs.setdefault("max_length", 190)
        kwargs.setdefault("widget", forms.EmailInput(attrs={"placeholder": "name@example.com",
                                                            "autocomplete": "email"}))
        kwargs.setdefault("error_messages", {"invalid": "সঠিক ইমেইল দিন, যেমন name@example.com"})
        super().__init__(**kwargs)

    def clean(self, value):
        return super().clean(value).lower()


class ContactField(forms.CharField):
    """এক ঘরেই মোবাইল নম্বর বা ইমেইল। ইমেইল চালু না থাকলে শুধু মোবাইল নম্বরের ঘর।"""

    def __init__(self, **kwargs):
        super().__init__(max_length=190, **kwargs)

    def clean(self, value):
        value = super().clean(value)
        return LoginEmailField().clean(value) if "@" in value else PhoneField().clean(value)

    def get_bound_field(self, form, field_name):
        both = email_ready()
        self.label = "মোবাইল নম্বর বা ইমেইল" if both else "মোবাইল নম্বর"
        self.widget.attrs.update({"placeholder": "01XXXXXXXXX বা name@example.com", "inputmode": "email", "data-contact": ""}
                                 if both else {"placeholder": "01XXXXXXXXX", "inputmode": "tel"})
        return super().get_bound_field(form, field_name)


class PhoneLoginForm(AuthenticationForm):
    """Django-র লগইন ফর্ম, শুধু লেবেলগুলো বাংলায় আর username ঘরে ফোন নম্বর বা ইমেইল।"""

    username = ContactField(widget=forms.TextInput(attrs={"autofocus": True, "autocomplete": "username"}))
    password = forms.CharField(label="পাসওয়ার্ড", strip=False,
                               widget=forms.PasswordInput(attrs={"autocomplete": "current-password"}))

    error_messages = {
        "invalid_login": "মোবাইল নম্বর, ইমেইল বা পাসওয়ার্ড সঠিক নয়।",
        "inactive": "এই অ্যাকাউন্টটি নিষ্ক্রিয়।",
    }

    def clean(self):
        phone = self.cleaned_data.get("username")
        if not phone:
            return super().clean()
        ip = client_ip(self.request)
        here = f"login:{phone}:{self.request.META.get('REMOTE_ADDR', '')}"
        # একই জায়গা থেকে ৫ বার, সব জায়গা মিলিয়ে এক অ্যাকাউন্টে ২০ বার, আর এক জায়গা থেকে সব অ্যাকাউন্ট মিলিয়ে ৫০ বার
        limits = {here: 5, f"login:{phone}": 20, **throttle.per_ip("login", ip, 50)}
        if throttle.is_blocked(limits):
            raise forms.ValidationError(throttle.MESSAGE)
        try:
            data = super().clean()
        except forms.ValidationError:
            throttle.record_failure(limits)
            raise
        throttle.clear(here)
        return data


def find_user(contact):
    """ফোন নম্বর বা লগইনের ইমেইল দিয়ে অ্যাকাউন্ট; না থাকলে None।"""
    try:
        return User.objects.get_by_natural_key(contact)
    except User.DoesNotExist:
        return None


class SignupStartForm(forms.Form):
    name = forms.CharField(label="আপনার নাম", max_length=150,
                           widget=forms.TextInput(attrs={"autocomplete": "name"}))
    phone = PhoneField()

    def clean_phone(self):
        phone = self.cleaned_data["phone"]
        if User.objects.filter(phone=phone).exists():
            raise forms.ValidationError("এই নম্বরে আগেই অ্যাকাউন্ট আছে। লগইন করুন বা পাসওয়ার্ড রিসেট করুন।")
        return phone


class EmailSignupForm(forms.Form):
    name = forms.CharField(label="আপনার নাম", max_length=150,
                           widget=forms.TextInput(attrs={"autocomplete": "name"}))
    email = LoginEmailField()

    def clean_email(self):
        email = self.cleaned_data["email"]
        if User.objects.filter(login_email=email).exists():
            raise forms.ValidationError("এই ইমেইলে আগেই অ্যাকাউন্ট আছে। লগইন করুন বা পাসওয়ার্ড রিসেট করুন।")
        return email


class ResetStartForm(forms.Form):
    contact = ContactField(widget=forms.TextInput(attrs={"autocomplete": "username"}))

    def clean_contact(self):
        contact = self.cleaned_data["contact"]
        if not find_user(contact):
            raise forms.ValidationError("এই নম্বর বা ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি।")
        return contact


class NewPasswordForm(forms.Form):
    """নতুন পাসওয়ার্ড দুবার; দুটি মেলে কি না আর যথেষ্ট শক্ত কি না দেখে।"""

    password1 = forms.CharField(label="পাসওয়ার্ড দিন", strip=False,
                                widget=forms.PasswordInput(attrs={"autocomplete": "new-password"}))
    password2 = forms.CharField(label="আবার পাসওয়ার্ড দিন", strip=False,
                                widget=forms.PasswordInput(attrs={"autocomplete": "new-password"}))

    def __init__(self, *args, user=None, **kwargs):
        self.user = user  # পাসওয়ার্ড যেন নিজের নাম বা ফোন নম্বরের মতো না হয়
        super().__init__(*args, **kwargs)

    def clean(self):
        data = super().clean()
        p1, p2 = data.get("password1"), data.get("password2")
        if p1 and p2 and p1 != p2:
            self.add_error("password2", "দুটি পাসওয়ার্ড মিলছে না।")
        elif p1:
            try:
                validate_password(p1, self.user)
            except forms.ValidationError as e:
                self.add_error("password1", e)
        return data


class OTPPasswordForm(NewPasswordForm):
    """OTP কোড + নতুন পাসওয়ার্ড (সাইনআপ ও রিসেট দুই জায়গাতেই)।"""

    code = forms.CharField(label="৬ অঙ্কের কোড", max_length=6, min_length=6,
                           widget=forms.TextInput(attrs={"inputmode": "numeric", "autocomplete": "one-time-code",
                                                         "autofocus": True}))
    field_order = ["code", "password1", "password2"]

    def clean_code(self):
        return latin_digits(self.cleaned_data["code"])


class ChangePasswordForm(NewPasswordForm):
    """প্রোফাইল থেকে পাসওয়ার্ড বদল: আগে এখনকার পাসওয়ার্ড মিলতে হবে।"""

    old_password = forms.CharField(label="এখনকার পাসওয়ার্ড", strip=False,
                                   widget=forms.PasswordInput(attrs={"autocomplete": "current-password"}))
    field_order = ["old_password", "password1", "password2"]

    def __init__(self, user, *args, **kwargs):
        super().__init__(*args, user=user, **kwargs)
        self.fields["password1"].label = "নতুন পাসওয়ার্ড"
        self.fields["password2"].label = "নতুন পাসওয়ার্ড আবার দিন"

    def clean_old_password(self):
        old = self.cleaned_data["old_password"]
        limits = {f"password:{self.user.pk}": 5}
        if throttle.is_blocked(limits):
            raise forms.ValidationError(throttle.MESSAGE)
        if not self.user.check_password(old):
            throttle.record_failure(limits)
            raise forms.ValidationError("এখনকার পাসওয়ার্ড মিলছে না।")
        return old


class ProfileForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ["name", "email", "date_of_birth", "gender", "address"]
        widgets = {
            # type=date ঘর শুধু YYYY-MM-DD বোঝে; format না দিলে বাংলা লোকেলের রূপ বসে আর ঘরটি খালি দেখায়
            "date_of_birth": forms.DateInput(format="%Y-%m-%d", attrs={"type": "date", "autocomplete": "bday"}),
            "name": forms.TextInput(attrs={"autocomplete": "name"}),
            "email": forms.EmailInput(attrs={"autocomplete": "email", "placeholder": "name@example.com"}),
            "address": forms.Textarea(attrs={"rows": 3, "autocomplete": "street-address",
                                             "placeholder": "বাড়ি, রোড, এলাকা"}),
        }

    def clean_date_of_birth(self):
        day = self.cleaned_data["date_of_birth"]
        if day and not 0 <= (timezone.localdate() - day).days < 130 * 366:
            raise forms.ValidationError("জন্ম তারিখটি ঠিক নেই, আবার দেখুন।")
        return day
