from django import forms
from django.contrib.auth.forms import AuthenticationForm


class PhoneLoginForm(AuthenticationForm):
    """Django-র লগইন ফর্ম, শুধু লেবেলগুলো বাংলায় আর username ঘরে ফোন নম্বর।"""

    username = forms.CharField(label="মোবাইল নম্বর", widget=forms.TextInput(
        attrs={"autofocus": True, "inputmode": "tel", "placeholder": "01XXXXXXXXX"}))
    password = forms.CharField(label="পাসওয়ার্ড", strip=False, widget=forms.PasswordInput)

    error_messages = {
        "invalid_login": "মোবাইল নম্বর বা পাসওয়ার্ড সঠিক নয়।",
        "inactive": "এই অ্যাকাউন্টটি নিষ্ক্রিয়।",
    }
