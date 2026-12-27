"""সাইনআপ, পাসওয়ার্ড রিসেট ও প্রোফাইল।

সাইনআপ দুই ধাপে: (১) নাম ও ফোন দিলে SMS-এ কোড যায়, (২) কোড ও পাসওয়ার্ড দিলে অ্যাকাউন্ট তৈরি হয়।
মাঝের তথ্য (নাম, ফোন) সেশনে রাখি, যাতে দ্বিতীয় পেজে আবার জিজ্ঞেস করতে না হয়।
"""
from django.contrib import messages
from django.contrib.auth import login, update_session_auth_hash
from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect, render
from django.utils import timezone
from django.utils.http import url_has_allowed_host_and_scheme

from .forms import ChangePasswordForm, OTPPasswordForm, ProfileForm, ResetStartForm, SignupStartForm
from .models import OTP, User
from .otp import OTPError, send_otp, verify_otp
from .overview import profile_overview


def safe_next(request, fallback="core:home"):
    nxt = request.POST.get("next") or request.GET.get("next") or request.session.get("signup_next")
    if nxt and url_has_allowed_host_and_scheme(nxt, allowed_hosts={request.get_host()}):
        return nxt
    return fallback


def _seconds_left(phone, purpose):
    """শেষ পাঠানো কোডটি আর কত সেকেন্ড কাজ করবে (পেজের ঘড়িতে দেখায়)।"""
    otp = OTP.objects.filter(phone=phone, purpose=purpose, is_verified=False).order_by("-created_at").first()
    return max(0, int((otp.expires_at - timezone.now()).total_seconds())) if otp else 0


def signup(request):
    if request.user.is_authenticated:
        return redirect("core:home")
    form = SignupStartForm(request.POST or None, initial=request.session.get("signup"))  # কোড আবার চাইলে নম্বর লেখা থাকে
    if request.method == "POST" and form.is_valid():
        try:
            send_otp(form.cleaned_data["phone"], OTP.Purpose.SIGNUP)
        except OTPError as e:
            form.add_error(None, str(e))
        else:
            request.session["signup"] = {"name": form.cleaned_data["name"], "phone": form.cleaned_data["phone"]}
            request.session["signup_next"] = request.GET.get("next", "")
            return redirect("accounts:signup_verify")
    return render(request, "accounts/signup.html", {"form": form, "next": request.GET.get("next", "")})


def signup_verify(request):
    data = request.session.get("signup")
    if not data:
        return redirect("accounts:signup")
    form = OTPPasswordForm(request.POST or None, user=User(phone=data["phone"], name=data["name"]))
    if request.method == "POST" and form.is_valid():
        try:
            verify_otp(data["phone"], OTP.Purpose.SIGNUP, form.cleaned_data["code"])
        except OTPError as e:
            form.add_error("code", str(e))
        else:
            if User.objects.filter(phone=data["phone"]).exists():
                messages.error(request, "এই নম্বরে আগেই অ্যাকাউন্ট আছে।")
                return redirect("accounts:login")
            user = User.objects.create_user(data["phone"], form.cleaned_data["password1"], name=data["name"])
            login(request, user)
            nxt = safe_next(request)
            request.session.pop("signup", None)
            request.session.pop("signup_next", None)
            messages.success(request, "অ্যাকাউন্ট তৈরি হয়েছে। স্বাগতম!")
            return redirect(nxt)
    return render(request, "accounts/otp_verify.html", {
        "form": form, "phone": data["phone"], "tag_name": data["name"], "title": "ফোন নম্বর যাচাই",
        "seconds_left": _seconds_left(data["phone"], OTP.Purpose.SIGNUP), "resend_url": "accounts:signup", "button": "অ্যাকাউন্ট তৈরি করুন",
    })


def password_reset(request):
    form = ResetStartForm(request.POST or None, initial={"phone": request.session.get("reset_phone", "")})
    if request.method == "POST" and form.is_valid():
        try:
            send_otp(form.cleaned_data["phone"], OTP.Purpose.RESET)
        except OTPError as e:
            form.add_error(None, str(e))
        else:
            request.session["reset_phone"] = form.cleaned_data["phone"]
            return redirect("accounts:password_reset_verify")
    return render(request, "accounts/password_reset.html", {"form": form})


def password_reset_verify(request):
    phone = request.session.get("reset_phone")
    if not phone:
        return redirect("accounts:password_reset")
    form = OTPPasswordForm(request.POST or None, user=User.objects.filter(phone=phone).first())
    if request.method == "POST" and form.is_valid():
        try:
            verify_otp(phone, OTP.Purpose.RESET, form.cleaned_data["code"])
        except OTPError as e:
            form.add_error("code", str(e))
        else:
            user = User.objects.get(phone=phone)
            user.set_password(form.cleaned_data["password1"])
            user.save(update_fields=["password"])
            request.session.pop("reset_phone", None)
            messages.success(request, "পাসওয়ার্ড বদলানো হয়েছে। নতুন পাসওয়ার্ড দিয়ে লগইন করুন।")
            return redirect("accounts:login")
    return render(request, "accounts/otp_verify.html", {
        "form": form, "phone": phone, "title": "নতুন পাসওয়ার্ড দিন",
        "seconds_left": _seconds_left(phone, OTP.Purpose.RESET), "resend_url": "accounts:password_reset", "button": "পাসওয়ার্ড বদলান",
    })


@login_required
def profile(request):
    """অর্ডার, রিপোর্ট, নিজের তথ্য ও পাসওয়ার্ড এক পেজে। দুটি ফর্ম আছে: name="form"-এর মান দেখে বোঝা যায় কোনটি।"""
    user = request.user
    change = request.method == "POST" and request.POST.get("form") == "password"
    form = ProfileForm(None if change else request.POST or None, instance=user)
    password_form = ChangePasswordForm(user, request.POST if change else None)
    if change:
        if password_form.is_valid():
            user.set_password(password_form.cleaned_data["password1"])
            user.save(update_fields=["password"])
            update_session_auth_hash(request, user)  # এই ডিভাইসে লগইন থাকে, বাকিগুলো থেকে বেরিয়ে যায়
            messages.success(request, "পাসওয়ার্ড বদলানো হয়েছে।")
            return redirect("accounts:profile")
    elif request.method == "POST" and form.is_valid():
        form.save()
        messages.success(request, "প্রোফাইল সেভ হয়েছে।")
        return redirect("accounts:profile")
    # ভুল মান দিলেও ওপরের কার্ডে সেভ করা তথ্যই থাকে
    saved = User.objects.get(pk=user.pk) if form.is_bound else user
    return render(request, "accounts/profile.html", {
        "form": form, "password_form": password_form, "saved": saved, **profile_overview(user)})
