from django.contrib.auth import views as auth_views
from django.urls import path

from . import two_factor, views
from .forms import PhoneLoginForm

app_name = "accounts"

urlpatterns = [
    path("login/", auth_views.LoginView.as_view(template_name="accounts/login.html",
                                                authentication_form=PhoneLoginForm), name="login"),
    # শুধু POST (হেডারের লগআউট বাটন)। GET চালু থাকলে অন্য সাইটের একটা লিংক বা ছবি দিয়েই কাউকে লগআউট করানো যেত।
    path("logout/", auth_views.LogoutView.as_view(http_method_names=["post", "options"]), name="logout"),
    path("signup/", views.signup, name="signup"),
    path("signup/verify/", views.signup_verify, name="signup_verify"),
    path("forgot-password/", views.password_reset, name="password_reset"),
    path("forgot-password/verify/", views.password_reset_verify, name="password_reset_verify"),
    path("2fa/", two_factor.two_factor, name="two_factor"),
    path("2fa/setup/", two_factor.setup, name="two_factor_setup"),
    path("2fa/manage/", two_factor.manage, name="two_factor_manage"),
    path("profile/", views.profile, name="profile"),
]
