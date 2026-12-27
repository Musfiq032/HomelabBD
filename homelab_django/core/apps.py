from django.apps import AppConfig
from django.contrib.admin import apps as admin_apps


class CoreConfig(AppConfig):
    default = True
    default_auto_field = "django.db.models.BigAutoField"
    name = "core"
    verbose_name = "মূল সেটিংস"


class OfficeAdminConfig(admin_apps.AdminConfig):
    default = False
    default_site = "core.admin_site.OfficeAdminSite"
