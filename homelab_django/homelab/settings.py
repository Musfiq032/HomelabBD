"""
Homelab BD - Django settings.

সব গোপন তথ্য (পাসওয়ার্ড, API কী) .env ফাইল থেকে আসে, কোডে লেখা থাকে না।
লোকাল কম্পিউটারে .env না থাকলে SQLite ডাটাবেস ব্যবহার হয়, cPanel-এ MySQL।
"""
from pathlib import Path
import os

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def env_bool(name, default=False):
    return os.getenv(name, str(default)).lower() in ("1", "true", "yes", "on")


SECRET_KEY = os.getenv("SECRET_KEY", "dev-only-insecure-key-change-me")
ALLOWED_HOSTS = [h.strip() for h in os.getenv("ALLOWED_HOSTS", "localhost,127.0.0.1").split(",") if h.strip()]
# DEBUG চালু হয় শুধু লোকাল কম্পিউটারে। আসল ডোমেইনে .env-এ DEBUG=True লিখলেও চালু হয় না, কারণ তাতে
# কোনো এরর হলে কোড ও ডাটাবেসের তথ্য সবাই দেখতে পেত। সার্ভারের এরর দেখুন logs/homelab.log-এ।
_LOCAL_HOSTS = {"localhost", "127.0.0.1", "[::1]", "testserver"}
DEBUG = all(h in _LOCAL_HOSTS for h in ALLOWED_HOSTS) and env_bool("DEBUG", True)
CSRF_TRUSTED_ORIGINS = [o.strip() for o in os.getenv("CSRF_TRUSTED_ORIGINS", "").split(",") if o.strip()]

INSTALLED_APPS = [
    "core.apps.OfficeAdminConfig",  # Django Admin, কিন্তু 2FA ছাড়া ঢোকা যায় না (core/admin_site.py)
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "django.contrib.sitemaps",
    "django.contrib.humanize",
    # 2FA: মোবাইলের Authenticator অ্যাপের কোড ও ব্যাকআপ কোড
    "django_otp",
    "django_otp.plugins.otp_totp",
    "django_otp.plugins.otp_static",
    # Homelab apps
    "core",
    "accounts",
    "locations",
    "catalog",
    "orders",
    "reports",
    "finance",
    "hr",
    "marketing",
    "staff",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "core.middleware.SecurityHeadersMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django_otp.middleware.OTPMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "homelab.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
                "core.context_processors.site",
            ],
        },
    },
]

WSGI_APPLICATION = "homelab.wsgi.application"

# ---------------------------------------------------------------------------
# Database
# DB_ENGINE=mysql হলে MySQL (cPanel), না হলে লোকাল SQLite ফাইল।
# MySQL-এর জন্য PyMySQL ব্যবহার করি: পুরোপুরি Python, cPanel-এ কম্পাইল লাগে না।
# ---------------------------------------------------------------------------
if os.getenv("DB_ENGINE", "sqlite") == "mysql":
    import pymysql

    pymysql.version_info = (2, 2, 1, "final", 0)  # Django-র mysqlclient ভার্সন চেক পার হতে
    pymysql.install_as_MySQLdb()
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.mysql",
            "NAME": os.getenv("DB_NAME", "homelab"),
            "USER": os.getenv("DB_USER", ""),
            "PASSWORD": os.getenv("DB_PASSWORD", ""),
            "HOST": os.getenv("DB_HOST", "localhost"),
            "PORT": os.getenv("DB_PORT", "3306"),
            "OPTIONS": {"charset": "utf8mb4", "init_command": "SET sql_mode='STRICT_TRANS_TABLES'"},
        }
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",
        }
    }

AUTH_USER_MODEL = "accounts.User"
LOGIN_URL = "accounts:login"
LOGIN_REDIRECT_URL = "core:home"
LOGOUT_REDIRECT_URL = "core:home"

# নতুন পাসওয়ার্ড Argon2 দিয়ে হ্যাশ হয়। আগের PBKDF2 হ্যাশও চলে; সেই ব্যবহারকারী পরের বার লগইন করলেই
# তাঁর হ্যাশ নিজে থেকে Argon2-তে বদলে যায়, পাসওয়ার্ড বদলাতে হয় না।
PASSWORD_HASHERS = [
    "accounts.hashers.HomelabArgon2Hasher",
    "django.contrib.auth.hashers.PBKDF2PasswordHasher",
]
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
     "OPTIONS": {"user_attributes": ("phone", "name", "email")}},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 8}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

# সেশন: কুকিতে শুধু একটি এলোমেলো আইডি থাকে, সব তথ্য ডাটাবেসে। Secure নিচে (DEBUG=False হলে)।
SESSION_COOKIE_HTTPONLY = True  # জাভাস্ক্রিপ্ট পড়তে পারে না
SESSION_COOKIE_SAMESITE = "Lax"  # অন্য সাইট থেকে পাঠানো ফর্মে কুকি যায় না
CSRF_COOKIE_HTTPONLY = True
CSRF_COOKIE_SAMESITE = "Lax"
STAFF_SESSION_SECONDS = 12 * 60 * 60  # স্টাফদের প্রতিদিন আবার লগইন; গ্রাহকদের ১৪ দিন (Django-র ডিফল্ট)

OTP_TOTP_ISSUER = "Homelab BD"  # Authenticator অ্যাপে এই নামে দেখায়

LANGUAGE_CODE = "bn"
TIME_ZONE = "Asia/Dhaka"
USE_I18N = True
LOCALE_PATHS = [BASE_DIR / "locale"]  # অফিস প্যানেলের যে লেখাগুলো Django ইংরেজিতে দেখায়, তার বাংলা
USE_TZ = True

STATIC_URL = "static/"
STATICFILES_DIRS = [BASE_DIR / "static"]
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedStaticFilesStorage"},
}

MEDIA_URL = "media/"
MEDIA_ROOT = Path(os.getenv("MEDIA_ROOT", BASE_DIR / "media"))

# রিপোর্ট ও প্রেসক্রিপশন রোগীর ব্যক্তিগত তথ্য। এগুলো public_html-এর বাইরে এই ফোল্ডারে থাকে,
# সরাসরি লিংকে খোলা যায় না; শুধু অনুমতি যাচাই করে Django ফাইল দেয় (reports/views.py)।
PRIVATE_MEDIA_ROOT = Path(os.getenv("PRIVATE_MEDIA_ROOT", BASE_DIR / "private_media"))
REPORT_RETENTION_DAYS = int(os.getenv("REPORT_RETENTION_DAYS", "30"))  # পুরনো সাইটে ১ মাস
PRESCRIPTION_RETENTION_DAYS = int(os.getenv("PRESCRIPTION_RETENTION_DAYS", "90"))

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# ---------------------------------------------------------------------------
# Homelab-specific settings
# ---------------------------------------------------------------------------
SITE_NAME = "হোমল্যাব বিডি"
SITE_NAME_EN = "Homelab BD"
SITE_URL = os.getenv("SITE_URL", "https://homelabbd.com")  # SMS-এর লিংকে বসে
SITE_PHONE = os.getenv("SITE_PHONE", "01337-460997")

# BulkSMSBD (https://bulksmsbd.net) - OTP ও মার্কেটিং SMS
BULK_SMS_API_KEY = os.getenv("BULK_SMS_API_KEY", "")
BULK_SMS_SENDER_ID = os.getenv("BULK_SMS_SENDER_ID", "")
SMS_ENABLED = env_bool("SMS_ENABLED", False)  # False হলে SMS পাঠানোর বদলে লগে লেখে

# কোডের মেইল। EMAIL_ENABLED=False থাকলে সার্ভারে অ্যাকাউন্ট খোলার পেজে ইমেইলের অপশন দেখায় না।
EMAIL_ENABLED = env_bool("EMAIL_ENABLED", False)
EMAIL_HOST = os.getenv("EMAIL_HOST", "localhost")
EMAIL_PORT = int(os.getenv("EMAIL_PORT") or 465)
EMAIL_HOST_USER = os.getenv("EMAIL_HOST_USER", "")
EMAIL_HOST_PASSWORD = os.getenv("EMAIL_HOST_PASSWORD", "")
EMAIL_USE_SSL = EMAIL_PORT == 465
EMAIL_USE_TLS = EMAIL_PORT == 587
EMAIL_TIMEOUT = 15
DEFAULT_FROM_EMAIL = f"{SITE_NAME_EN} <{EMAIL_HOST_USER or 'no-reply@localhost'}>"

# লগইন পেজে Google ও Facebook বাটন। এখন শুধু ডিজাইন আছে, তাই পেছনের কাজ শেষ না হওয়া পর্যন্ত বন্ধ থাকবে
SOCIAL_LOGIN = env_bool("SOCIAL_LOGIN", False)

if not DEBUG:
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_SSL_REDIRECT = env_bool("SECURE_SSL_REDIRECT", True)
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    # SSL ঠিকমতো চলছে নিশ্চিত হওয়ার পর .env-এ SECURE_HSTS_SECONDS=31536000 দিন (গাইড দেখুন)
    SECURE_HSTS_SECONDS = int(os.getenv("SECURE_HSTS_SECONDS", "0"))
    if SECRET_KEY.startswith("dev-only"):
        from django.core.exceptions import ImproperlyConfigured
        raise ImproperlyConfigured(".env-এ SECRET_KEY দিন (DEBUG=False অবস্থায় ডিফল্ট কী চলবে না)।")
SECURE_REFERRER_POLICY = "same-origin"
X_FRAME_OPTIONS = "DENY"

# লগ: লোকালে টার্মিনালে, সার্ভারে logs/homelab.log ফাইলে (১ MB হলে নতুন ফাইল, শেষ ৫টি থাকে)
LOG_DIR = Path(os.getenv("LOG_DIR", BASE_DIR / "logs"))
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {"plain": {"format": "%(asctime)s %(levelname)s %(name)s: %(message)s"}},
    "handlers": {"console": {"class": "logging.StreamHandler", "formatter": "plain"}},
    "root": {"handlers": ["console"], "level": "INFO"},
}
if not DEBUG:
    LOG_DIR.mkdir(parents=True, exist_ok=True)
    LOGGING["handlers"]["file"] = {
        "class": "logging.handlers.RotatingFileHandler", "filename": str(LOG_DIR / "homelab.log"),
        "maxBytes": 1024 * 1024, "backupCount": 5, "formatter": "plain", "encoding": "utf-8",
    }
    LOGGING["root"] = {"handlers": ["file"], "level": os.getenv("LOG_LEVEL", "WARNING")}
