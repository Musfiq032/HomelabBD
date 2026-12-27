# Homelab BD (Django সংস্করণ)

পুরনো Node.js + Next.js সাইটের বদলে Django + MySQL + সার্ভারে তৈরি HTML টেমপ্লেট।

**ভার্সন:** cPanel-এ Python 3.8 আছে বলে Django 4.2 ব্যবহার হচ্ছে। কোড Python 3.8 থেকে 3.13 আর Django 4.2 থেকে 5.2 সবগুলোতেই চলে (টেস্ট করা)। নতুন কোড লেখার সময় Python 3.8-এ চলে না এমন সিনট্যাক্স (যেমন `str | None`, `match`) ব্যবহার করবেন না।
পুরো পরিকল্পনা: [`../docs/audit-report-bn.md`](../docs/audit-report-bn.md)। cPanel-এ তোলার নিয়ম: [`../docs/cpanel-deploy-bn.md`](../docs/cpanel-deploy-bn.md)।

## নিজের কম্পিউটারে চালানো

```bash
cd homelab_django
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate           # টেবিল তৈরি (SQLite, কোনো সেটআপ লাগে না)
python manage.py seed_catalog      # ৪২০টি টেস্ট, ল্যাব, প্যাকেজ, এলাকা তোলা
python manage.py createsuperuser   # অফিস প্যানেলের জন্য অ্যাডমিন (ফোন নম্বর দিয়ে)
python manage.py runserver
```

- সাইট: http://127.0.0.1:8000/
- স্টাফ প্যানেল (প্রতিদিনের কাজ): http://127.0.0.1:8000/staff/
- অফিস প্যানেল (Django Admin, সব ডাটা): http://127.0.0.1:8000/office/
- টেস্ট চালাতে: `python manage.py test`

লোকালি MySQL ব্যবহার করতে চাইলে `.env.example` কপি করে `.env` বানান এবং `DB_ENGINE=mysql` দিন।

## পুরনো কোডের কোন অংশ কোথায় গেল

| পুরনো (Node/Next.js) | নতুন (Django) | কী করে |
|---|---|---|
| `homelab-backend/src/app/modules/*/*.model.ts` (Mongoose স্কিমা) | প্রতিটি অ্যাপের `models.py` | ডাটাবেসের টেবিল |
| `*.route.ts` + `*.controller.ts` + `*.service.ts` | `urls.py` + `views.py` | কোন URL-এ কী দেখাবে |
| `*.validation.ts` (Zod) | `forms.py` / মডেলের `choices` | ইনপুট যাচাই |
| `homelab-frontend/src/app/**/page.tsx` (React) | `templates/**.html` | পেজের HTML |
| Tailwind CSS | `static/css/homelab.css` | ডিজাইন |
| JWT কুকি + `middleware.ts` | Django সেশন লগইন + `@login_required` | লগইন |
| `permission` অ্যারে | `accounts/permissions.py` (স্টাফ প্যানেল), Django Group ও Permission (অফিস প্যানেল) | কে কী করতে পারবে |
| অ্যাডমিন CRUD পেজ (`(admin)/admin/*`) | Django Admin (`*/admin.py`) | ডাটা যোগ/বদল |
| স্টাফদের কাজের পেজ (`(admin)/user/*`) | `staff/` অ্যাপ + `orders/workflow.py` | অর্ডার, পেমেন্ট, সংগ্রহকারী |
| `helpers/sendSMS.ts` | `core/sms.py` | BulkSMSBD দিয়ে SMS |
| `node-cron` | management command + cPanel Cron Jobs | নির্দিষ্ট সময়ে কাজ |
| `public/uploads/report` (সবার জন্য খোলা) | `private_media/` + অনুমতি যাচাই করা ভিউ | রিপোর্ট ও প্রেসক্রিপশন |
| `(admin)/user/reports-&-printing/*` (১৪টি পেজ) | `finance/reports.py` + একটি টেমপ্লেট | প্রিন্ট ও CSV সহ |
| Socket.IO | কয়েক সেকেন্ড পরপর চেক (polling) | নতুন অর্ডারের নোটিফিকেশন |

## অ্যাপগুলো

| অ্যাপ | কী আছে |
|---|---|
| `homelab/` | সেটিংস, মূল `urls.py`, `wsgi.py` |
| `core/` | হোম পেজ, FAQ, সাইট সেটিং, নোটিফিকেশন, SMS হেল্পার, সব মডেলের কমন ফিল্ড (`TimeStampedModel`) |
| `accounts/` | ফোন নম্বর দিয়ে লগইন করা `User`, রোল, OTP |
| `locations/` | বিভাগ, জেলা, থানা |
| `catalog/` | ল্যাব, টেস্ট, ল্যাবভিত্তিক দাম (B2C/B2B), প্যাকেজ, ব্যানার, `seed_catalog` কমান্ড |
| `orders/` | অর্ডার, আইটেম, পেমেন্ট, রিফান্ড, কুপন, সংগ্রহকারী নির্ধারণ, প্রেসক্রিপশন, রেটিং |
| `reports/` | রিপোর্ট ফাইল ও ডিসপ্যাচ, আপলোড/পাঠানোর নিয়ম (`services.py`), সুরক্ষিত ডাউনলোড, `cleanup_files` কমান্ড |
| `finance/` | খরচ, ল্যাব বিল, প্রাপ্ত কমিশন; `/staff/finance/` পেজ; সব হিসাবের রিপোর্ট `reports.py`-তে (নতুন রিপোর্ট যোগ করতে একটি ফাংশন লিখে `REPORTS`-এ যোগ করুন) |
| `hr/` | কর্মচারী, বেতন, বেতন পরিবর্তন, বোনাস; `/staff/hr/` পেজ, নিয়ম `services.py`-তে |
| `marketing/` | SMS খসড়া ও ইতিহাস; `/staff/marketing/sms/` থেকে যাচাই করে পাঠানো |
| `staff/` | স্টাফ প্যানেল: ড্যাশবোর্ড, অর্ডারের কাজ, ফোনের অর্ডার, সংগ্রহকারী, ইনভয়েস, নোটিফিকেশন (কোনো নিজস্ব মডেল নেই) |

## লগইন ও অনুমতি

- **কে কী পারবে:** সব নিয়ম `accounts/permissions.py`-তে। নতুন স্টাফ পেজে `@roles_required(...)` দিন; একই পেজের ভেতরের আলাদা কাজে `require_role(...)`। শুধু বাটন লুকানো নিরাপত্তা নয়।
- **2FA:** `/staff/` ও `/office/`-এ ঢুকতে পাসওয়ার্ডের পর Authenticator অ্যাপের কোড লাগে (`accounts/two_factor.py`)।
- **টেস্ট:** `accounts/tests/test_security.py` প্রতিটি `/staff/` ও `/office/` ঠিকানা নিজে খুঁজে দেখে বন্ধ আছে কি না, আর রোলের ছক মেলায়।

## নিরাপদ কোড লেখার নিয়ম

- ফর্ম বা ঠিকানা থেকে আসা আইডি, ফেরার ঠিকানা (`next`, `back`) আর IP সরাসরি ব্যবহার করবেন না, `core/http.py`-র ফাংশন দিয়ে নিন।
- কুয়েরি সবসময় Django ORM দিয়ে। `raw()`, `extra()` বা হাতে জোড়া SQL নেই, দরকারও হয় না।
- টেমপ্লেটে `|safe`, `onclick=` বা সরাসরি `<script>` লিখবেন না। কোড যাবে `static/js`-এ (`core/middleware.py`-র নিয়মে ব্রাউজার বাকিগুলো চালায় না)।
- আপলোডের নতুন ঘরে `core/uploads.py`-র `validate_upload` দিন। বারবার চেষ্টার সীমা: `accounts/throttle.py`।
- এসব নিয়মের টেস্ট: `core/tests/test_code_security.py`।

## Django-র কয়েকটি মূল ধারণা (Node থেকে আসলে)

- **মডেল** (`models.py`): একটি Python ক্লাস = একটি টেবিল। ফিল্ড বদলালে `python manage.py makemigrations` তারপর `migrate` চালান, Django নিজেই টেবিল বদলে দেয়।
- **ভিউ** (`views.py`): একটি ফাংশন, যে রিকোয়েস্ট নেয়, ডাটাবেস থেকে তথ্য আনে, আর `render()` দিয়ে টেমপ্লেটে পাঠায়। React-এর মতো আলাদা API কল লাগে না।
- **টেমপ্লেট** (`templates/`): সাধারণ HTML, ভেতরে `{{ variable }}` আর `{% for %}`। `base.html` সব পেজের কাঠামো, অন্য পেজ `{% extends "base.html" %}` দিয়ে শুরু হয়।
- **Admin** (`admin.py`): মডেল রেজিস্টার করলেই অফিস প্যানেলে তালিকা, সার্চ, ফিল্টার, ফর্ম তৈরি হয়ে যায়। চেহারা: `templates/admin/` ও `static/css/office.css` (রঙ `staff.css` থেকে), মেনুর ক্রম ও আইকন `core/admin_site.py`। Django-র ইংরেজি লেখার বাংলা: `locale/bn/`।
