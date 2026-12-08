from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.forms import UserChangeForm, UserCreationForm

from .models import OTP, User


class HomelabUserCreationForm(UserCreationForm):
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
    list_display = ("phone", "name", "role", "status", "is_staff", "date_joined")
    list_filter = ("role", "status", "is_staff")
    search_fields = ("phone", "name", "referred_by")
    ordering = ("-date_joined",)
    filter_horizontal = ("groups", "user_permissions", "areas")
    fieldsets = (
        (None, {"fields": ("phone", "password")}),
        ("ব্যক্তিগত তথ্য", {"fields": ("name", "email", "date_of_birth", "gender", "address", "referred_by")}),
        ("রোল ও অনুমতি", {"fields": ("role", "status", "is_staff", "is_superuser", "groups",
                                     "user_permissions", "areas")}),
        ("সময়", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = ((None, {"classes": ("wide",), "fields": ("phone", "name", "role", "password1", "password2")}),)


@admin.register(OTP)
class OTPAdmin(admin.ModelAdmin):
    list_display = ("phone", "purpose", "is_verified", "expires_at", "created_at")
    list_filter = ("purpose", "is_verified")
    search_fields = ("phone",)
    exclude = ("code",)  # কোড স্টাফদেরও দেখানোর দরকার নেই
