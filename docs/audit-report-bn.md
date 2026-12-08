# Homelab BD পুরনো সাইট অডিট ও Django রূপান্তর পরিকল্পনা

তারিখ: ৮ ডিসেম্বর ২০২৬ · রিপো: Musfiq032/HomelabBD

## ১. সংক্ষেপে

পুরনো সাইটে দুটি অংশ: **homelab-backend** (Node.js + Express + TypeScript + MongoDB, প্রায় ২৫,৫০০ লাইন, ৩৯টি API মডিউল) এবং **homelab-frontend** (Next.js 15 + React + Tailwind, প্রায় ১০০টি পেজ)। নতুন সংস্করণে দুটো মিলে একটি **Django + MySQL** প্রজেক্ট হবে, যেখানে পেজগুলো সার্ভারে HTML টেমপ্লেট দিয়ে তৈরি হবে। আলাদা API সার্ভার, React বা Node লাগবে না।

## ২. ফিচার তালিকা (যা রাখতে হবে)

### গ্রাহকের দিক (পাবলিক সাইট)
- হোম পেজ: ব্যানার স্লাইডার, জনপ্রিয় টেস্ট ও প্যাকেজ
- টেস্ট তালিকা ও বিস্তারিত (`/diagnostic`, `/diagnostic/<slug>`): প্রতিটি টেস্টের দাম ল্যাব অনুযায়ী আলাদা (Thyrocare, Praava, Popular ইত্যাদি)
- প্যাকেজ তালিকা ও বিস্তারিত (`/package`, `/package/<slug>`)
- কার্ট, চেকআউট, কুপন কোড, সংগ্রহের তারিখ ও টাইম স্লট (সকাল ৮টা থেকে রাত ৮টা, ২ ঘণ্টা করে)
- প্রেসক্রিপশন আপলোড (ছবি দিলে টিম ফোন করে অর্ডার নেয়), কালেকশন রিকোয়েস্ট
- ফোন নম্বর + OTP দিয়ে সাইনআপ, লগইন, পাসওয়ার্ড ভুলে গেলে OTP
- গ্রাহক ড্যাশবোর্ড: আমার অর্ডার, প্রোফাইল, রিপোর্ট ডাউনলোড
- অর্ডার আইডি + ফোন দিয়ে লগইন ছাড়াই রিপোর্ট দেখা (`/report-login`)
- রেটিং/ফিডব্যাক, FAQ, প্রাইভেসি, টার্মস পেজ

### অফিসের দিক (স্টাফ প্যানেল)
- অর্ডার ম্যানেজমেন্ট: অনলাইন ও ফোন-কলের অর্ডার, স্ট্যাটাস (pending → confirmed → assigned-provider → sample-collected → processing → report-delivered → complete / canceled)
- পেমেন্ট (নগদ, কার্ড, bKash, Rocket, ব্যাংক, চেক), বকেয়া আদায়, রিফান্ড, ইনভয়েস প্রিন্ট (বারকোড/QR সহ)
- প্রোভাইডার (ফ্লেবোটমিস্ট) অ্যাসাইন, তাদের বিল পরিশোধ
- রিপোর্ট আপলোড (PDF), রিপোর্ট ডিসপ্যাচ (হার্ড কপি/সফট কপি)
- ল্যাব/হাসপাতালের বিল (B2B দাম) ও কমিশন আদায়ের হিসাব
- খরচ (Expense) ও খরচের ক্যাটাগরি, আয়-ব্যয় বিবরণী
- ১৪টি রিপোর্ট ও প্রিন্ট: অর্ডার, পেমেন্ট-ভিত্তিক, রেফারেল-ভিত্তিক, রিফান্ড, সার্ভিস/গ্রুপ/ডিভিশন-ভিত্তিক সারাংশ, কমিশন, হাসপাতাল বিল, প্রোভাইডার পেমেন্ট, খরচ, ইনকাম স্টেটমেন্ট
- SMS মার্কেটিং: বাল্ক SMS, ড্রাফট, ইতিহাস, SMS ব্যালান্স সীমা
- নোটিফিকেশন (নতুন অর্ডার এলে শব্দসহ সতর্কবার্তা)
- HR: বিভাগ, পদবি, কর্মচারী, বেতন, বেতন বৃদ্ধি/কমানো, বেতন প্রদান (paid/unpaid/due), বোনাস, HR রিপোর্ট
- অ্যাডমিন সেটআপ: ব্যবহারকারী ও রোল, পারমিশন, ব্যানার, কুপন, ল্যাব, সার্ভিস গ্রুপ/ডিভিশন, টেস্ট, প্যাকেজ, বিভাগ/জেলা/থানা

### ইউজার রোল
patient, admin, super_admin, account_admin, provider (স্যাম্পল সংগ্রহকারী), hospital, report_processor, hr_admin, general_user, rent_collector। এর ওপর আলাদা পারমিশন (create-user, create-service, hr-management ইত্যাদি)।

## ৩. ডাটা মডেল (MongoDB কালেকশন → MySQL টেবিল)

| পুরনো (MongoDB) | নতুন Django মডেল | মন্তব্য |
|---|---|---|
| users | `accounts.User` | ফোন নম্বর দিয়ে লগইন, রোল |
| permissions | Django-র নিজস্ব Group/Permission | আলাদা টেবিল লাগবে না |
| otps | `accounts.OTP` | |
| divisions, districts, thanas | `locations.Division/District/Thana` | |
| hospitals | `catalog.Lab` | পার্টনার ল্যাব |
| servicegroups, servicedivisions | `catalog.ServiceGroup/ServiceDivision` | |
| services (priceVariant অ্যারে) | `catalog.Service` + `catalog.LabPrice` | ল্যাবভিত্তিক দাম আলাদা টেবিলে: B2C দাম, B2B দাম, ল্যাব কোড |
| packages | `catalog.Package` (টেস্টের সাথে many-to-many) | |
| banners | `catalog.Banner` | |
| orders (patient এমবেডেড) | `orders.Order` | রোগীর তথ্য একই টেবিলে কলাম হিসেবে |
| orderitems, payments, refunds | `orders.OrderItem/Payment/Refund` | ORDERID স্ট্রিং-এর বদলে ForeignKey |
| coupons (usageLogs) | `orders.Coupon` + `orders.CouponUsage` | |
| assignedproviders | `orders.ProviderAssignment` | |
| prescriptions, ratings | `orders.Prescription/Rating` | |
| reports, reportdispatches | `reports.Report/ReportDispatch` | |
| expenses, expensecategories, hospitalbills, commissionreceiveds | `finance.*` | |
| departments, designations, employees, salaries, ... bonuses | `hr.*` | |
| sms, smsdrafts, settings, notifications | `marketing.*`, `core.SiteSetting`, `core.Notification` | |

## ৪. থার্ড-পার্টি সার্ভিস

| সার্ভিস | কাজ | Django-তে |
|---|---|---|
| **BulkSMSBD** (bulksmsbd.net) | OTP ও মার্কেটিং SMS | একই API, Python `requests` দিয়ে একটি ছোট ফাংশন |
| **Cloudinary** | ব্যানার/প্যাকেজ/ল্যাবের ছবি | cPanel-এর নিজস্ব ডিস্কে `media/` ফোল্ডারে রাখা (খরচ শূন্য)। পরে চাইলে আবার Cloudinary |
| লোকাল ডিস্ক | রিপোর্ট PDF, প্রেসক্রিপশন | `media/` ফোল্ডারে, শুধু লগইন করা মালিক/স্টাফ দেখতে পারবে |
| **Socket.IO** | নতুন অর্ডারের রিয়েল-টাইম নোটিফিকেশন | cPanel-এ WebSocket চলে না, তাই প্রতি ২০-৩০ সেকেন্ডে ছোট একটা চেক (polling)। ব্যবহারকারীর কাছে প্রায় একই অভিজ্ঞতা |
| **node-cron** | ৯০ দিনের পুরনো রিপোর্ট/প্রেসক্রিপশন মুছে ফেলা | Django management command + cPanel Cron Jobs |
| পেমেন্ট গেটওয়ে | **নেই।** bKash/Rocket শুধু হাতে এন্ট্রি দেওয়ার পদ্ধতি হিসেবে আছে | পরে bKash/SSLCommerz যোগ করা যাবে |
| JWT কুকি | লগইন | Django-র নিজস্ব সেশন লগইন (সহজ ও নিরাপদ) |
| googleapis | package.json-এ আছে কিন্তু কোডে ব্যবহার নেই | বাদ |

## ৫. ডাটা ফোল্ডারে কী আছে

- **রাখার মতো (ক্যাটালগ):** ৪২০টি টেস্ট, প্রতিটিতে ল্যাবভিত্তিক B2C ও B2B দাম; ৮টি ল্যাব; ৩১টি সার্ভিস গ্রুপ; ২টি সার্ভিস ডিভিশন; ৮টি প্যাকেজ; ২টি ব্যানার; ৮ বিভাগ, ৬৪ জেলা, ৫৩ থানা (ঢাকা); ১২টি খরচের ক্যাটাগরি; বিভাগ/পদবি; সেটিংস। এগুলো একটি কমান্ড (`python manage.py seed_catalog`) দিয়ে নতুন ডাটাবেসে তোলা হবে।
- **বাদ (গ্রাহক/লেনদেন):** ৭টি অর্ডার, ১৫টি অর্ডার আইটেম, পেমেন্ট, রিপোর্ট, খরচ, হাসপাতাল বিল, SMS ইতিহাস। আপনার কথামতো এগুলো নেওয়া হবে না। ইউজার ফাইল ডাটা ফোল্ডারে নেই।

## ৬. cPanel-এ Django চলবে কি?

**হ্যাঁ, চলবে।** বেশিরভাগ cPanel হোস্টে "Setup Python App" আছে (CloudLinux + Phusion Passenger)। সেখানে Python ভার্সন বেছে নিয়ে virtualenv তৈরি হয়, `passenger_wsgi.py` ফাইল দিয়ে Django চালু হয়, আর cPanel-এর MySQL ডাটাবেস ব্যবহার করা যায়।

cPanel-এর জন্য যা মেনে চলব:
- MySQL ড্রাইভার হিসেবে **PyMySQL** (পুরোপুরি Python, কম্পাইল লাগে না; `mysqlclient` শেয়ার্ড হোস্টে প্রায়ই ইনস্টল হয় না)
- স্ট্যাটিক ফাইলের জন্য **WhiteNoise** (আলাদা সার্ভার কনফিগ লাগে না)
- কোনো Redis, Celery, WebSocket বা Node নয়
- নির্ভরতা (dependency) খুব কম: Django, PyMySQL, WhiteNoise, python-dotenv, requests, Pillow
- হোস্ট কেনার আগে দেখে নিন: "Setup Python App" আছে কি না, Python 3.10 বা তার বেশি আছে কি না, SSH/Terminal আছে কি না।

**বিকল্প:**
- **ছোট VPS** (যেমন Hetzner, DigitalOcean, Contabo; মাসে প্রায় ৫-৭ ডলার): পুরো নিয়ন্ত্রণ, Gunicorn + Nginx, পরে WebSocket/Celery যোগ করা যায়। তবে সার্ভার আপডেট ও নিরাপত্তা নিজেকে দেখতে হবে।
- **PythonAnywhere**: Django-র জন্য বানানো, সেটআপ সহজ, MySQL আছে। মাসে প্রায় ৫-১২ ডলার।
- **পরামর্শ:** শুরুতে cPanel (খরচ কম, আপনি অভ্যস্ত), কোড এমনভাবে লেখা হবে যেন পরে কোনো পরিবর্তন ছাড়াই VPS-এ সরানো যায়।

## ৭. নতুন Django প্রজেক্টের কাঠামো

```
homelab_django/
├── manage.py
├── passenger_wsgi.py        # cPanel এই ফাইল দিয়ে সাইট চালায়
├── requirements.txt
├── .env.example             # পাসওয়ার্ড/কী এখানে, কোডে নয়
├── homelab/                 # প্রজেক্ট সেটিংস, urls.py, wsgi.py
├── core/                    # বেস টেমপ্লেট, হোম পেজ, সেটিংস, SMS হেল্পার, নোটিফিকেশন
├── accounts/                # ফোন-ভিত্তিক User, OTP, লগইন/সাইনআপ, রোল
├── locations/               # বিভাগ, জেলা, থানা
├── catalog/                 # ল্যাব, টেস্ট, ল্যাবভিত্তিক দাম, প্যাকেজ, ব্যানার
├── orders/                  # কার্ট, চেকআউট, অর্ডার, পেমেন্ট, রিফান্ড, কুপন, প্রোভাইডার, প্রেসক্রিপশন
├── reports/                 # রিপোর্ট আপলোড, ডিসপ্যাচ, গ্রাহকের রিপোর্ট দেখা
├── finance/                 # খরচ, ল্যাব বিল, কমিশন, আয়-ব্যয় রিপোর্ট
├── hr/                      # কর্মচারী, বেতন, বোনাস
├── marketing/               # বাল্ক SMS, ড্রাফট
├── templates/               # সব HTML টেমপ্লেট
└── static/css/homelab.css   # ব্র্যান্ড রং ও ফন্ট (Anek Bangla, Hind Siliguri)
```

## ৮. ধাপে ধাপে কাজের পরিকল্পনা (প্রতিটি ধাপ আলাদা PR)

1. **ভিত্তি:** প্রজেক্ট কাঠামো, সব মডেল, Django Admin (স্টাফরা প্রথম দিন থেকেই ডাটা দেখতে/বদলাতে পারবে), পুরনো ক্যাটালগ সিড, ব্র্যান্ড টেমপ্লেট, হোম/টেস্ট/প্যাকেজ পেজ, cPanel ডিপ্লয় গাইড
2. **গ্রাহক অ্যাকাউন্ট ও অর্ডার:** OTP সাইনআপ/লগইন, কার্ট, চেকআউট, কুপন, প্রেসক্রিপশন আপলোড, আমার অর্ডার
3. **স্টাফ প্যানেল:** অর্ডার কাজের ধারা, পেমেন্ট/বকেয়া/রিফান্ড, প্রোভাইডার অ্যাসাইন, ইনভয়েস প্রিন্ট, নোটিফিকেশন
4. **রিপোর্ট:** আপলোড, ডিসপ্যাচ, গ্রাহক ও অর্ডার আইডি দিয়ে রিপোর্ট দেখা, ৯০ দিনের ক্লিনআপ
5. **হিসাব:** খরচ, ল্যাব বিল, কমিশন, ১৪টি রিপোর্ট ও প্রিন্ট
6. **HR ও SMS মার্কেটিং**
7. **লাইভ করা:** cPanel-এ ডিপ্লয়, ডোমেইন, SSL, ব্যাকআপ

প্রতিটি PR-এ সহজ বাংলায় ব্যাখ্যা থাকবে: কোন ফাইল কী করে, Node/Next.js-এর কোন অংশ Django-র কোন অংশে গেল।
