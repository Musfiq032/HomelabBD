from django.apps import AppConfig
from django.contrib.auth.signals import user_logged_in


def limit_staff_session(sender, request, user, **kwargs):
    from django.conf import settings
    if user.is_staff:
        request.session.set_expiry(settings.STAFF_SESSION_SECONDS)


class AccountsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "accounts"
    verbose_name = "ব্যবহারকারী"

    def ready(self):
        user_logged_in.connect(limit_staff_session, dispatch_uid="limit_staff_session")
