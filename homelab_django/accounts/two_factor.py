"""স্টাফদের দ্বিতীয় ধাপের যাচাই (2FA)।

পাসওয়ার্ড ঠিক হলেও মোবাইলের Authenticator অ্যাপের ৬ অঙ্কের কোড না দিলে /staff/ আর /office/ খোলে না।
ফোন হারালে ব্যাকআপ কোড; সেটিও না থাকলে সুপার অ্যাডমিন অফিস প্যানেল থেকে, অথবা সার্ভারে
`python manage.py reset_2fa 01XXXXXXXXX` দিয়ে রিসেট করা যায়।
"""
import base64
import secrets
from functools import wraps

import django_otp
import segno
from django import forms
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.contrib.auth.views import redirect_to_login
from django.core.exceptions import PermissionDenied
from django.shortcuts import redirect, render, resolve_url
from django.utils.crypto import salted_hmac
from django.views.decorators.cache import never_cache
from django_otp.plugins.otp_static.models import StaticDevice
from django_otp.plugins.otp_totp.models import TOTPDevice

from .forms import latin_digits
from .permissions import is_verified_staff
from .views import safe_next

BACKUP_CODES = 10
SETUP_KEY = "two_factor_setup"


class CodeForm(forms.Form):
    code = forms.CharField(label="অ্যাপের কোড বা ব্যাকআপ কোড", max_length=20, widget=forms.TextInput(
        attrs={"autocomplete": "one-time-code", "autofocus": True, "spellcheck": "false"}))

    def clean_code(self):
        return latin_digits(self.cleaned_data["code"]).replace(" ", "").replace("-", "").lower()


class SetupForm(CodeForm):
    code = forms.CharField(label="৬ অঙ্কের কোড", max_length=6, widget=forms.TextInput(
        attrs={"autocomplete": "one-time-code", "autofocus": True, "inputmode": "numeric"}))


def confirmed_device(user):
    return TOTPDevice.objects.filter(user=user, confirmed=True).first()


def _hash_backup(user, code):
    """ব্যাকআপ কোড ডাটাবেসে হ্যাশ হয়ে থাকে (ঘরটি ১৬ অক্ষরের)।"""
    return salted_hmac("accounts.backup", f"{user.pk}:{code}", algorithm="sha256").hexdigest()[:16]


def new_backup_codes(user):
    """পুরনোগুলো বাতিল করে নতুন কোড বানায়। আসল কোড শুধু এই একবারই পাওয়া যায়।"""
    device, _ = StaticDevice.objects.get_or_create(user=user, defaults={"name": "backup"})
    device.token_set.all().delete()
    codes = [secrets.token_hex(5) for _ in range(BACKUP_CODES)]
    for code in codes:
        device.token_set.create(token=_hash_backup(user, code))
    return [f"{c[:5]}-{c[5:]}" for c in codes]


def reset(user):
    """2FA মুছে দেয়: পরের বার ঢোকার সময় আবার QR কোড স্ক্যান করতে হবে। খোলা সেশনও আর যাচাই করা থাকে না।"""
    TOTPDevice.objects.filter(user=user).delete()
    StaticDevice.objects.filter(user=user).delete()


def check_code(user, code):
    """অ্যাপের কোড বা ব্যাকআপ কোড মেলায়। ফল: (ডিভাইস বা None, ভুলের বার্তা)।

    ভুল হলে django-otp অপেক্ষার সময় প্রতিবার দ্বিগুণ করে, আর একই কোড দুবার চলে না।
    """
    if code.isdigit() and len(code) == 6:
        device = confirmed_device(user)
    else:
        device, code = StaticDevice.objects.filter(user=user).first(), _hash_backup(user, code)
    if not device:
        return None, "কোডটি সঠিক নয়।"
    return verify(user, device, code)


def verify(user, device, code):
    device.refresh_from_db()
    allowed, _ = device.verify_is_allowed()
    if not allowed:
        return None, "বারবার ভুল কোড দেওয়া হয়েছে। একটু অপেক্ষা করে আবার চেষ্টা করুন।"
    ok = django_otp.verify_token(user, device.persistent_id, code)
    return ok, "" if ok else "কোডটি সঠিক নয়। অ্যাপে এখন যে কোডটি দেখাচ্ছে সেটি দিন।"


def staff_only(view):
    @never_cache
    @login_required
    @wraps(view)
    def wrapper(request, *args, **kwargs):
        if not request.user.is_staff:
            raise PermissionDenied
        return view(request, *args, **kwargs)
    return wrapper


def _finish(request, device):
    django_otp.login(request, device)
    request.session.cycle_key()  # যাচাইয়ের পর নতুন সেশন আইডি


@staff_only
def two_factor(request):
    """প্রতিবার লগইনের পর কোড চাওয়ার পেজ।"""
    nxt = safe_next(request, "staff:home")
    if is_verified_staff(request.user):
        return redirect(nxt)
    if not confirmed_device(request.user):
        return redirect_to_login(resolve_url(nxt), resolve_url("accounts:two_factor_setup"))
    form = CodeForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        device, error = check_code(request.user, form.cleaned_data["code"])
        if device:
            _finish(request, device)
            return redirect(nxt)
        form.add_error("code", error)
    return render(request, "accounts/two_factor.html", {"form": form, "next": resolve_url(nxt)})


@staff_only
def setup(request):
    """প্রথমবার: QR কোড স্ক্যান করে অ্যাপের একটি কোড দিলে 2FA চালু হয়।"""
    nxt = safe_next(request, "staff:home")
    if confirmed_device(request.user):
        return redirect_to_login(resolve_url(nxt), resolve_url("accounts:two_factor"))
    # গোপন কী এই সেশনেই বানানো হতে হবে, যাতে আগে কেউ দেখে রাখা কী চালু হয়ে না যায়
    device = TOTPDevice.objects.filter(user=request.user, confirmed=False, pk=request.session.get(SETUP_KEY)).first()
    if not device:
        TOTPDevice.objects.filter(user=request.user, confirmed=False).delete()
        device = TOTPDevice.objects.create(user=request.user, name="phone", confirmed=False)
        request.session[SETUP_KEY] = device.pk
    form = SetupForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        ok, error = verify(request.user, device, form.cleaned_data["code"])
        if ok:
            ok.confirmed = True
            ok.save(update_fields=["confirmed"])
            request.session.pop(SETUP_KEY, None)
            _finish(request, ok)
            return _show_codes(request, nxt)
        form.add_error("code", error)
    secret = base64.b32encode(device.bin_key).decode()
    return render(request, "accounts/two_factor_setup.html", {
        "form": form, "next": resolve_url(nxt), "otpauth": device.config_url,
        "qr": segno.make(device.config_url, error="m").svg_data_uri(scale=5, dark="#131E3C", border=3),
        "secret": " ".join(secret[i:i + 4] for i in range(0, len(secret), 4))})


def _show_codes(request, nxt):
    return render(request, "accounts/two_factor_codes.html", {
        "codes": new_backup_codes(request.user), "next": resolve_url(nxt)})


@staff_only
def manage(request):
    """নতুন ব্যাকআপ কোড, বা নতুন ফোনে সরানো। দুটোতেই এখনকার একটি কোড লাগে।"""
    if not is_verified_staff(request.user):
        return redirect_to_login(request.path, resolve_url("accounts:two_factor"))
    form = CodeForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        device, error = check_code(request.user, form.cleaned_data["code"])
        if not device:
            form.add_error("code", error)
        elif request.POST.get("do") == "move":
            reset(request.user)
            messages.info(request, "পুরনো ফোনের কোড আর চলবে না। নতুন ফোনে QR কোডটি স্ক্যান করুন।")
            return redirect("accounts:two_factor_setup")
        else:
            return _show_codes(request, "staff:home")
    left = StaticDevice.objects.filter(user=request.user).first()
    return render(request, "accounts/two_factor_manage.html", {
        "form": form, "codes_left": left.token_set.count() if left else 0})
