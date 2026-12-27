import secrets
from datetime import timedelta

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone
from django.utils.crypto import constant_time_compare, salted_hmac

from core.models import Status


class UserManager(BaseUserManager):
    """ফোন নম্বর বা যাচাই করা ইমেইল দিয়ে ইউজার (Django-র ডিফল্ট username-এর বদলে)।"""

    use_in_migrations = True

    def get_by_natural_key(self, username):
        """লগইনের সময় Django এটি ডাকে। @ থাকলে ইমেইল, নইলে ফোন নম্বর।"""
        if "@" in (username or ""):
            return self.get(login_email=username.lower())
        return self.get(phone=username)

    def create_user(self, phone=None, password=None, **extra):
        if not phone and not extra.get("login_email"):
            raise ValueError("ফোন নম্বর বা ইমেইল লাগবে")
        user = self.model(phone=phone or None, **extra)
        user.set_password(password)  # পাসওয়ার্ড Argon2 দিয়ে হ্যাশ করে রাখে (accounts/hashers.py)
        user.save(using=self._db)
        return user

    def create_superuser(self, phone, password=None, **extra):
        extra.setdefault("role", User.Role.SUPER_ADMIN)
        extra.setdefault("is_staff", True)
        extra.setdefault("is_superuser", True)
        return self.create_user(phone, password, **extra)


class User(AbstractBaseUser, PermissionsMixin):
    """পুরনো `users` কালেকশনের বদলে। লগইন হয় ফোন নম্বর বা ইমেইল + পাসওয়ার্ড দিয়ে।

    পুরনো `permission: [String]` ফিল্ডের কাজ এখন Django-র নিজস্ব Group ও Permission করে
    (PermissionsMixin থেকে পাওয়া `groups` ও `user_permissions`)।
    """

    class Role(models.TextChoices):
        PATIENT = "patient", "রোগী/গ্রাহক"
        ADMIN = "admin", "অ্যাডমিন"
        SUPER_ADMIN = "super_admin", "সুপার অ্যাডমিন"
        ACCOUNT_ADMIN = "account_admin", "হিসাব অ্যাডমিন"
        PROVIDER = "provider", "স্যাম্পল সংগ্রহকারী"
        HOSPITAL = "hospital", "হাসপাতাল/ল্যাব"
        REPORT_PROCESSOR = "report_processor", "রিপোর্ট প্রসেসর"
        HR_ADMIN = "hr_admin", "HR অ্যাডমিন"
        GENERAL_USER = "general_user", "সাধারণ স্টাফ"
        RENT_COLLECTOR = "rent_collector", "কালেক্টর"

    class Gender(models.TextChoices):
        MALE = "male", "পুরুষ"
        FEMALE = "female", "নারী"
        OTHER = "other", "অন্যান্য"

    # ইমেইল দিয়ে খোলা অ্যাকাউন্টে ফোন খালি (NULL) থাকে
    phone = models.CharField("ফোন নম্বর", max_length=20, unique=True, null=True, blank=True)
    # শুধু কোড দিয়ে যাচাই করা ইমেইল এখানে বসে। নিচের email শুধু যোগাযোগের, যাচাই ছাড়াই বদলানো যায়, তাই তা দিয়ে লগইন হয় না।
    # ১৯০: পুরনো MySQL-এ utf8mb4-এর unique ইনডেক্স এর বেশি ধরে না
    login_email = models.EmailField("লগইনের ইমেইল", max_length=190, unique=True, null=True, blank=True)
    name = models.CharField("নাম", max_length=150)
    email = models.EmailField("ইমেইল", blank=True)
    role = models.CharField("রোল", max_length=20, choices=Role.choices, default=Role.PATIENT)
    date_of_birth = models.DateField("জন্ম তারিখ", null=True, blank=True)
    gender = models.CharField("লিঙ্গ", max_length=10, choices=Gender.choices, blank=True)
    address = models.TextField("ঠিকানা", blank=True)
    areas = models.ManyToManyField("locations.Thana", blank=True, verbose_name="কাজের এলাকা",
                                   help_text="প্রোভাইডার কোন থানাগুলোতে স্যাম্পল নেয়")
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.ACTIVE)
    referred_by = models.CharField("রেফার করেছেন", max_length=150, blank=True)
    is_staff = models.BooleanField("স্টাফ প্যানেলে ঢুকতে পারবে", default=False)
    date_joined = models.DateTimeField("যোগদানের সময়", default=timezone.now)

    objects = UserManager()

    USERNAME_FIELD = "phone"
    REQUIRED_FIELDS = ["name"]

    class Meta:
        verbose_name = "ব্যবহারকারী"
        verbose_name_plural = "ব্যবহারকারী"

    def __str__(self):
        return f"{self.name} ({self.login_id})"

    def clean(self):
        super().clean()
        self.login_email = (self.login_email or "").lower() or None
        if not self.phone and not self.login_email:
            raise ValidationError("ফোন নম্বর বা লগইনের ইমেইল, অন্তত একটি লাগবে।")

    @property
    def login_id(self):
        return self.phone or self.login_email

    @property
    def is_active(self):
        return self.status == Status.ACTIVE


class OTP(models.Model):
    """ফোনে বা ইমেইলে পাঠানো এককালীন কোড। ডাটাবেসে কোডের হ্যাশ থাকে, আসল কোড শুধু SMS বা মেইলে যায়।"""

    class Purpose(models.TextChoices):
        SIGNUP = "signup", "সাইনআপ"
        RESET = "reset", "পাসওয়ার্ড রিসেট"

    sent_to = models.CharField("ফোন বা ইমেইল", max_length=190, db_index=True)
    code = models.CharField(max_length=64)
    attempts = models.PositiveSmallIntegerField("ভুল চেষ্টা", default=0)
    purpose = models.CharField(max_length=10, choices=Purpose.choices)
    expires_at = models.DateTimeField()
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "OTP"
        verbose_name_plural = "OTP"

    def __str__(self):
        return f"{self.sent_to} ({self.purpose})"

    @classmethod
    def issue(cls, sent_to, purpose, minutes=2):
        """নতুন কোড। ফল: (OTP, আসল কোড)। আসল কোড আর কোথাও রাখা হয় না।"""
        code = f"{secrets.randbelow(1000000):06d}"
        otp = cls.objects.create(
            sent_to=sent_to, code=cls.hash_code(sent_to, code), purpose=purpose,
            expires_at=timezone.now() + timedelta(minutes=minutes),
        )
        return otp, code

    @staticmethod
    def hash_code(sent_to, code):
        # ৬ অঙ্কের কোড সব মিলিয়ে দেখা সহজ, তাই SECRET_KEY মেশানো HMAC
        return salted_hmac("accounts.OTP", f"{sent_to}:{code}", algorithm="sha256").hexdigest()

    def matches(self, code):
        return constant_time_compare(self.code, self.hash_code(self.sent_to, code))

    @property
    def is_expired(self):
        return timezone.now() > self.expires_at


class FailedAttempt(models.Model):
    """একটি ভুল চেষ্টা (accounts/throttle.py)। এক দিনের পুরনোগুলো নিজে থেকে মুছে যায়।"""

    key = models.CharField(max_length=100)
    created_at = models.DateTimeField(default=timezone.now, db_index=True)

    class Meta:
        indexes = [models.Index(fields=["key", "created_at"], name="failed_key_time")]
