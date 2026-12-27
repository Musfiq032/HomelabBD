"""সাইনআপ, পাসওয়ার্ড রিসেট ও প্রোফাইল।

সাইনআপ দুই ধাপে: (১) নাম ও ফোন দিলে SMS-এ, নাম ও ইমেইল দিলে মেইলে কোড যায়, (২) কোড ও পাসওয়ার্ড দিলে অ্যাকাউন্ট তৈরি হয়।
মাঝের তথ্য (নাম, ফোন বা ইমেইল) সেশনে রাখি, যাতে দ্বিতীয় পেজে আবার জিজ্ঞেস করতে না হয়।
"""
from django.contrib import messages
from django.contrib.auth import login, update_session_auth_hash
from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect, render
from django.urls import reverse
from django.utils import timezone
from django.utils.http import url_has_allowed_host_and_scheme

from core.http import client_ip
from core.mail import email_ready

from . import throttle
from .forms import (ChangePasswordForm, EmailSignupForm, OTPPasswordForm, ProfileForm, ResetStartForm, SignupStartForm,
                    find_user)
from .models import OTP, User
from .otp import OTPError, send_otp, verify_otp
from .overview import profile_overview


def safe_next(request, fallback="core:home"):
    nxt = request.POST.get("next") or request.GET.get("next") or request.session.get("signup_next")
    if nxt and url_has_allowed_host_and_scheme(nxt, allowed_hosts={request.get_host()}):
        return nxt
    return fallback


def _may_ask(request, form):
    """এই দুটি পেজ বলে দেয় কোন নম্বরে অ্যাকাউন্ট আছে; তাই একে একে হাজার নম্বর মিলিয়ে দেখা আটকানো হয়।"""
    if throttle.allow("ask", client_ip(request), 60):
        return True
    form.errors.clear()  # নইলে "এই নম্বরে অ্যাকাউন্ট আছে/নেই" লেখাটি থেকে যেত
    form.add_error(None, "এই ইন্টারনেট সংযোগ থেকে অনেকবার চেষ্টা হয়েছে। এক ঘণ্টা পরে আবার চেষ্টা করুন।")
    return False


def _verify_context(contact, purpose, **extra):
    """কোডের পেজে যা যা লাগে। seconds_left: শেষ পাঠানো কোডটি আর কত সেকেন্ড কাজ করবে (পেজের ঘড়িতে দেখায়)।"""
    otp = OTP.objects.filter(sent_to=contact, purpose=purpose, is_verified=False).order_by("-created_at").first()
    left = max(0, int((otp.expires_at - timezone.now()).total_seconds())) if otp else 0
    return {"contact": contact, "by_email": "@" in contact, "seconds_left": left, **extra}


def signup(request):
    if request.user.is_authenticated:
        return redirect("core:home")
    by_email = email_ready() and request.GET.get("by") == "email"
    form_class, field = (EmailSignupForm, "email") if by_email else (SignupStartForm, "phone")
    old = request.session.get("signup") or {}  # কোড আবার চাইলে আগের লেখা থাকে
    form = form_class(request.POST or None, initial={"name": old.get("name"), field: old.get(field)})
    if request.method == "POST" and _may_ask(request, form) and form.is_valid():
        contact = form.cleaned_data[field]
        try:
            send_otp(contact, OTP.Purpose.SIGNUP, client_ip(request))
        except OTPError as e:
            form.add_error(None, str(e))
        else:
            request.session["signup"] = {"name": form.cleaned_data["name"], field: contact}
            request.session["signup_next"] = request.GET.get("next", "")
            return redirect("accounts:signup_verify")
    return render(request, "accounts/signup.html", {
        "form": form, "next": request.GET.get("next", ""), "by_email": by_email, "email_ready": email_ready()})


def signup_verify(request):
    data = request.session.get("signup")
    if not data:
        return redirect("accounts:signup")
    email = data.get("email")
    contact = email or data["phone"]
    # যাচাই করা ইমেইল লগইনের জন্য, আর একই ইমেইল যোগাযোগের ঘরেও বসে
    fields = {"name": data["name"], **({"login_email": email, "email": email} if email else {"phone": contact})}
    form = OTPPasswordForm(request.POST or None, user=User(**fields))
    if request.method == "POST" and form.is_valid():
        try:
            verify_otp(contact, OTP.Purpose.SIGNUP, form.cleaned_data["code"])
        except OTPError as e:
            form.add_error("code", str(e))
        else:
            if find_user(contact):
                messages.error(request, f"এই {'ইমেইলে' if email else 'নম্বরে'} আগেই অ্যাকাউন্ট আছে।")
                return redirect("accounts:login")
            user = User.objects.create_user(password=form.cleaned_data["password1"], **fields)
            login(request, user)
            nxt = safe_next(request)
            request.session.pop("signup", None)
            request.session.pop("signup_next", None)
            messages.success(request, "অ্যাকাউন্ট তৈরি হয়েছে। স্বাগতম!")
            return redirect(nxt)
    return render(request, "accounts/otp_verify.html", _verify_context(
        contact, OTP.Purpose.SIGNUP, form=form, tag_name=data["name"], button="অ্যাকাউন্ট তৈরি করুন",
        title="ইমেইল যাচাই" if email else "ফোন নম্বর যাচাই",
        resend_url=reverse("accounts:signup") + ("?by=email" if email else "")))


def password_reset(request):
    form = ResetStartForm(request.POST or None, initial={"contact": request.session.get("reset_contact", "")})
    if request.method == "POST" and _may_ask(request, form) and form.is_valid():
        contact = form.cleaned_data["contact"]
        try:
            send_otp(contact, OTP.Purpose.RESET, client_ip(request))
        except OTPError as e:
            form.add_error(None, str(e))
        else:
            request.session["reset_contact"] = contact
            return redirect("accounts:password_reset_verify")
    return render(request, "accounts/password_reset.html", {"form": form, "email_ready": email_ready()})


def password_reset_verify(request):
    contact = request.session.get("reset_contact")
    user = find_user(contact) if contact else None
    if not user:
        return redirect("accounts:password_reset")
    form = OTPPasswordForm(request.POST or None, user=user)
    if request.method == "POST" and form.is_valid():
        try:
            verify_otp(contact, OTP.Purpose.RESET, form.cleaned_data["code"])
        except OTPError as e:
            form.add_error("code", str(e))
        else:
            user.set_password(form.cleaned_data["password1"])
            user.save(update_fields=["password"])
            request.session.pop("reset_contact", None)
            messages.success(request, "পাসওয়ার্ড বদলানো হয়েছে। নতুন পাসওয়ার্ড দিয়ে লগইন করুন।")
            return redirect("accounts:login")
    return render(request, "accounts/otp_verify.html", _verify_context(
        contact, OTP.Purpose.RESET, form=form, button="পাসওয়ার্ড বদলান", title="নতুন পাসওয়ার্ড দিন",
        resend_url=reverse("accounts:password_reset")))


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
