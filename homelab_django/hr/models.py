from django.db import models
from django.utils import timezone

from core.models import PaymentMethod, Status, TimeStampedModel


class Department(TimeStampedModel):
    name = models.CharField("নাম", max_length=100, unique=True)
    description = models.CharField("বিবরণ", max_length=255, blank=True)
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        verbose_name = "বিভাগ (HR)"
        verbose_name_plural = "বিভাগ (HR)"

    def __str__(self):
        return self.name


class Designation(TimeStampedModel):
    name = models.CharField("নাম", max_length=100, unique=True)
    description = models.CharField("বিবরণ", max_length=255, blank=True)
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        verbose_name = "পদবি"
        verbose_name_plural = "পদবি"

    def __str__(self):
        return self.name


class Employee(TimeStampedModel):
    class Gender(models.TextChoices):
        MALE = "male", "পুরুষ"
        FEMALE = "female", "নারী"
        OTHER = "other", "অন্যান্য"

    employee_id = models.CharField("কর্মচারী আইডি", max_length=20, unique=True)
    name = models.CharField("নাম", max_length=150)
    gender = models.CharField("লিঙ্গ", max_length=10, choices=Gender.choices, blank=True)
    email = models.EmailField("ইমেইল", blank=True)
    contact_no = models.CharField("মোবাইল", max_length=20, unique=True)
    address = models.TextField("ঠিকানা", blank=True)
    nid = models.CharField("NID", max_length=30, blank=True)
    photo = models.ImageField("ছবি", upload_to="employees/", blank=True)
    department = models.ForeignKey(Department, on_delete=models.PROTECT, verbose_name="বিভাগ")
    designation = models.ForeignKey(Designation, on_delete=models.PROTECT, verbose_name="পদবি")
    date_of_joining = models.DateField("যোগদান", default=timezone.localdate)
    base_salary = models.DecimalField("মূল বেতন", max_digits=10, decimal_places=2, default=0)
    salary = models.DecimalField("বর্তমান বেতন", max_digits=10, decimal_places=2, default=0)
    user = models.OneToOneField("accounts.User", on_delete=models.SET_NULL, null=True, blank=True,
                                related_name="employee", verbose_name="লগইন অ্যাকাউন্ট")
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        ordering = ["employee_id"]
        verbose_name = "কর্মচারী"
        verbose_name_plural = "কর্মচারী"

    def __str__(self):
        return f"{self.name} ({self.employee_id})"


class SalaryChange(TimeStampedModel):
    """বেতন বৃদ্ধি বা কমানো (পুরনো salary-increment ও salary-decrement একসাথে)।"""

    class Kind(models.TextChoices):
        INCREMENT = "increment", "বৃদ্ধি"
        DECREMENT = "decrement", "কমানো"

    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name="salary_changes")
    kind = models.CharField("ধরন", max_length=10, choices=Kind.choices)
    previous_salary = models.DecimalField("আগের বেতন", max_digits=10, decimal_places=2)
    new_salary = models.DecimalField("নতুন বেতন", max_digits=10, decimal_places=2)
    reason = models.CharField("কারণ", max_length=255, blank=True)

    class Meta:
        verbose_name = "বেতন পরিবর্তন"
        verbose_name_plural = "বেতন পরিবর্তন"


class Salary(TimeStampedModel):
    """এক কর্মচারীর এক মাসের বেতন শিট।"""

    employee = models.ForeignKey(Employee, on_delete=models.PROTECT, related_name="salaries")
    month = models.PositiveSmallIntegerField("মাস (১-১২)")
    year = models.PositiveSmallIntegerField("বছর")
    salary = models.DecimalField("বেতন", max_digits=10, decimal_places=2)
    deduction = models.DecimalField("কর্তন", max_digits=10, decimal_places=2, default=0)
    net_salary = models.DecimalField("নিট বেতন", max_digits=10, decimal_places=2)
    paid = models.DecimalField("পরিশোধিত", max_digits=10, decimal_places=2, default=0)
    due = models.DecimalField("বকেয়া", max_digits=10, decimal_places=2, default=0)
    note = models.CharField("নোট", max_length=255, blank=True)

    class Meta:
        unique_together = [("employee", "month", "year")]
        ordering = ["-year", "-month"]
        verbose_name = "বেতন"
        verbose_name_plural = "বেতন"

    def __str__(self):
        return f"{self.employee} {self.month}/{self.year}"


class SalaryPayment(TimeStampedModel):
    class Type(models.TextChoices):
        NEW = "new", "নতুন"
        DUE = "due", "বকেয়া"

    salary = models.ForeignKey(Salary, on_delete=models.CASCADE, related_name="payments")
    amount = models.DecimalField("টাকা", max_digits=10, decimal_places=2)
    method = models.CharField("মাধ্যম", max_length=20, choices=PaymentMethod.choices, default=PaymentMethod.CASH)
    type = models.CharField("ধরন", max_length=5, choices=Type.choices, default=Type.NEW)
    note = models.CharField("নোট", max_length=255, blank=True)

    class Meta:
        verbose_name = "বেতন প্রদান"
        verbose_name_plural = "বেতন প্রদান"


class BonusType(TimeStampedModel):
    """বোনাসের তালিকা, যেমন ঈদ বোনাস (পুরনো `bonus-list`)।"""

    class Kind(models.TextChoices):
        PERCENTAGE = "percentage", "বেতনের শতাংশ"
        FIXED = "fixed", "নির্দিষ্ট টাকা"
        CUSTOM = "custom", "প্রতিবার আলাদা"

    name = models.CharField("নাম", max_length=100, unique=True)
    kind = models.CharField("ধরন", max_length=10, choices=Kind.choices, default=Kind.FIXED)
    amount = models.DecimalField("পরিমাণ", max_digits=10, decimal_places=2, default=0)
    description = models.CharField("বিবরণ", max_length=255, blank=True)
    status = models.CharField("অবস্থা", max_length=10, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        verbose_name = "বোনাসের ধরন"
        verbose_name_plural = "বোনাসের ধরন"

    def __str__(self):
        return self.name


class Bonus(TimeStampedModel):
    employee = models.ForeignKey(Employee, on_delete=models.PROTECT, related_name="bonuses")
    bonus_type = models.ForeignKey(BonusType, on_delete=models.PROTECT, verbose_name="বোনাস")
    amount = models.DecimalField("টাকা", max_digits=10, decimal_places=2)
    method = models.CharField("মাধ্যম", max_length=20, choices=PaymentMethod.choices, default=PaymentMethod.CASH)
    is_paid = models.BooleanField("পরিশোধিত", default=False)
    note = models.CharField("নোট", max_length=255, blank=True)

    class Meta:
        verbose_name = "বোনাস"
        verbose_name_plural = "বোনাস"
