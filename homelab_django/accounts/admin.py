from django.contrib import admin, messages
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.forms import UserChangeForm, UserCreationForm

from django_otp.plugins.otp_static.models import StaticDevice
from django_otp.plugins.otp_totp.models import TOTPDevice

from .forms import PhoneField
from .models import OTP, User
from .two_factor import reset

# 2FA-র গোপন কী কেউ যেন অফিস প্যানেল থেকে দেখতে বা বদলাতে না পারে, সুপার অ্যাডমিনও না
admin.site.unregister([TOTPDevice, StaticDevice])

# এগুলো বদলালে অনুমতি বাড়ে, তাই শুধু সুপারইউজার পারেন
POWER_FIELDS = ("role", "is_staff", "is_superuser", "groups", "user_permissions")


class HomelabUserCreationForm(UserCreationForm):
    phone = PhoneField()  # অফিস থেকে খোলা অ্যাকাউন্টে ফোন নম্বর লাগবেই

    class Meta:
        model = User
        fields = ("phone", "name", "role")


class HomelabUserChangeForm(UserChangeForm):
    class Meta:
        model = User
        fields = "__all__"


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    form = HomelabUserChangeForm
    add_form = HomelabUserCreationForm
    list_display = ("login_id", "name", "role", "status", "is_staff", "date_joined")
    list_filter = ("role", "status", "is_staff")
    search_fields = ("phone", "login_email", "name", "referred_by")
    ordering = ("-date_joined",)
    filter_horizontal = ("groups", "user_permissions", "areas")
    fieldsets = (
        (None, {"fields": ("phone", "login_email", "password")}),
        ("ব্যক্তিগত তথ্য", {"fields": ("name", "email", "date_of_birth", "gender", "address", "referred_by")}),
        ("রোল ও অনুমতি", {"fields": ("role", "status", "is_staff", "is_superuser", "groups",
                                     "user_permissions", "areas")}),
        ("সময়", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = ((None, {"classes": ("wide",), "fields": ("phone", "name", "role", "password1", "password2")}),)
    actions = ["reset_two_factor"]

    @admin.display(description="মোবাইল বা ইমেইল", ordering="phone")
    def login_id(self, obj):
        return obj.login_id

    # অন্য স্টাফ ব্যবহারকারী বদলানোর Django অনুমতি পেলেও নিজেকে বা কাউকে অ্যাডমিন বানাতে পারেন না,
    # আর কোনো স্টাফ অ্যাকাউন্টে (পাসওয়ার্ডসহ) হাত দিতে পারেন না।
    def get_readonly_fields(self, request, obj=None):
        fields = super().get_readonly_fields(request, obj)
        return fields if request.user.is_superuser else (*fields, *POWER_FIELDS)

    def _may_touch(self, request, obj):
        return obj is None or request.user.is_superuser or not (obj.is_staff or obj.is_superuser)

    def has_change_permission(self, request, obj=None):
        return super().has_change_permission(request, obj) and self._may_touch(request, obj)

    def has_delete_permission(self, request, obj=None):
        return super().has_delete_permission(request, obj) and self._may_touch(request, obj)

    def has_reset_permission(self, request):
        return request.user.is_superuser

    @admin.action(description="2FA রিসেট করুন (ফোন হারালে)", permissions=["reset"])
    def reset_two_factor(self, request, queryset):
        for user in queryset:
            reset(user)
            self.log_change(request, user, "2FA রিসেট")
        messages.success(request, f"{len(queryset)} জনের 2FA রিসেট হয়েছে। পরের লগইনে তাঁরা নতুন QR কোড পাবেন।")


@admin.register(OTP)
class OTPAdmin(admin.ModelAdmin):
    list_display = ("sent_to", "purpose", "is_verified", "expires_at", "created_at")
    list_filter = ("purpose", "is_verified")
    search_fields = ("sent_to",)
    exclude = ("code",)  # কোড স্টাফদেরও দেখানোর দরকার নেই
