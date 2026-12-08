import random
from datetime import timedelta

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone

from core.models import Status


class UserManager(BaseUserManager):
    """ফোন নম্বর দিয়ে ইউজার তৈরি করার নিয়ম (Django-র ডিফল্ট username-এর বদলে)।"""

    use_in_migrations = True

    def create_user(self, phone, password=None, **extra):
        if not phone:
            raise ValueError("ফোন নম্বর লাগবে")
        user = self.model(phone=phone, **extra)
        user.set_password(password)  # পাসওয়ার্ড হ্যাশ করে রাখে (bcrypt-এর কাজ)
        user.save(using=self._db)
        return user

    def create_superuser(self, phone, password=None, **extra):
        extra.setdefault("role", User.Role.SUPER_ADMIN)
        extra.setdefault("is_staff", True)
        extra.setdefault("is_superuser", True)
        return self.create_user(phone, password, **extra)


class User(AbstractBaseUser, PermissionsMixin):
    """পুরনো `users` কালেকশনের বদলে। লগইন হয় ফোন নম্বর + পাসওয়ার্ড দিয়ে।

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

    phone = models.CharField("ফোন নম্বর", max_length=20, unique=True)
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
        return f"{self.name} ({self.phone})"

    @property
    def is_active(self):
        return self.status == Status.ACTIVE


class OTP(models.Model):
    """ফোনে পাঠানো এককালীন কোড। ২ মিনিট মেয়াদ।"""

    class Purpose(models.TextChoices):
        SIGNUP = "signup", "সাইনআপ"
        RESET = "reset", "পাসওয়ার্ড রিসেট"

    phone = models.CharField(max_length=20, db_index=True)
    code = models.CharField(max_length=6)
    purpose = models.CharField(max_length=10, choices=Purpose.choices)
    expires_at = models.DateTimeField()
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "OTP"
        verbose_name_plural = "OTP"

    def __str__(self):
        return f"{self.phone} ({self.purpose})"

    @classmethod
    def issue(cls, phone, purpose, minutes=2):
        code = f"{random.SystemRandom().randint(0, 999999):06d}"
        return cls.objects.create(
            phone=phone, code=code, purpose=purpose,
            expires_at=timezone.now() + timedelta(minutes=minutes),
        )

    @property
    def is_expired(self):
        return timezone.now() > self.expires_at
