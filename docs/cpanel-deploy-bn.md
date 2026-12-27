# cPanel-এ Homelab BD (Django) তোলার নিয়ম

## হোস্টিং কেনার আগে যাচাই করুন
- cPanel-এ **"Setup Python App"** আছে কি না (CloudLinux Python Selector)
- Python **3.8 বা তার বেশি** আছে কি না। বর্তমান সার্ভারে 3.8.20 আছে, তাই প্রজেক্ট Django 4.2-এ চলে।

> **নিরাপত্তা নোট:** Python 3.8 (অক্টোবর ২০২৪) আর Django 4.2 (এপ্রিল ২০২৬) দুটোরই নিরাপত্তা আপডেট বন্ধ হয়ে গেছে। হোস্ট পরে Python 3.10 বা তার বেশি দিলে `requirements.txt`-এ `Django>=5.2,<5.3` বসিয়ে `pip install -r requirements.txt` চালালেই হবে, কোড বদলাতে হবে না।
- **Terminal** বা SSH অ্যাক্সেস আছে কি না
- MySQL ডাটাবেস তৈরি করা যায় কি না

না থাকলে হোস্টিং কোম্পানিকে জিজ্ঞেস করুন, অথবা VPS বা PythonAnywhere বিবেচনা করুন।

## ধাপ ১: MySQL ডাটাবেস
1. cPanel > **MySQL Databases**
2. নতুন ডাটাবেস তৈরি করুন, যেমন `cpuser_homelab`
3. নতুন ইউজার তৈরি করে শক্ত পাসওয়ার্ড দিন
4. ইউজারকে ডাটাবেসে যোগ করে **ALL PRIVILEGES** দিন

## ধাপ ২: কোড সার্ভারে আনা
cPanel > **Git Version Control** থেকে রিপো ক্লোন করুন (যেমন `~/homelabbd`), অথবা Terminal-এ:
```bash
git clone https://github.com/Musfiq032/HomelabBD.git ~/homelabbd
```
রিপো প্রাইভেট হলে GitHub-এ একটি Personal Access Token বা Deploy Key লাগবে।

## ধাপ ৩: Python App তৈরি
1. cPanel > **Setup Python App** > **Create Application**
2. Python version: তালিকার সর্বশেষটি (এখন 3.8.20)
3. Application root: `homelabbd/homelab_django`
4. Application URL: আপনার ডোমেইন
5. Application startup file: `passenger_wsgi.py`
6. Application Entry point: `application`
7. **Create** চাপুন। উপরে একটি কমান্ড দেখাবে (`source /home/.../virtualenv/.../activate && cd ...`), সেটি কপি করুন।

## ধাপ ৪: প্যাকেজ ইনস্টল ও .env
Terminal খুলে কপি করা কমান্ডটি চালান, তারপর:
```bash
pip install -r requirements.txt
cp .env.example .env
nano .env      # SECRET_KEY, ALLOWED_HOSTS, DB_NAME, DB_USER, DB_PASSWORD বসান
```
SECRET_KEY বানাতে:
```bash
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

## ধাপ ৫: ডাটাবেস, ক্যাটালগ, স্ট্যাটিক ফাইল
```bash
python manage.py migrate
python manage.py seed_catalog
python manage.py createsuperuser
python manage.py collectstatic --noinput
```

## ধাপ ৬: চালু করা
Setup Python App পেজে **Restart** চাপুন। এরপর `https://আপনার-ডোমেইন/` আর `https://আপনার-ডোমেইন/office/` খুলে দেখুন।

## ছবি ও রিপোর্ট ফাইল (media)
আপলোড করা ফাইল `homelab_django/media/` ফোল্ডারে থাকে। cPanel-এ সেটা পাবলিক করতে public_html-এ একটি symlink দিন:
```bash
ln -s ~/homelabbd/homelab_django/media ~/public_html/media
```

## রিপোর্ট ও প্রেসক্রিপশন (private_media)
রোগীর রিপোর্ট আর প্রেসক্রিপশন `media/`-তে থাকে না। এগুলো থাকে `homelab_django/private_media/` ফোল্ডারে, যেটা public_html-এর বাইরে, তাই কেউ সরাসরি লিংক দিয়ে খুলতে পারে না। সাইট আগে দেখে নেয় কে চাইছেন (স্টাফ, অর্ডারের গ্রাহক, অথবা যিনি অর্ডার আইডি ও মোবাইল নম্বর দিয়েছেন), তারপর ফাইল দেয়।
- এই ফোল্ডারের **কোনো symlink দেবেন না**।
- অন্য জায়গায় রাখতে চাইলে `.env`-এ `PRIVATE_MEDIA_ROOT=/home/cpaneluser/homelab_private` লিখুন।

## প্রতিদিনের পরিষ্কার (Cron Job)
পুরনো সাইটের মতো রিপোর্ট ফাইল ৩০ দিন আর প্রেসক্রিপশন ৯০ দিন পর মুছে যায়। এটা চালাতে cPanel > **Cron Jobs** > **Add New Cron Job**:
- Common Settings: **Once Per Day** (অথবা Minute `0`, Hour `3`)
- Command (virtualenv-এর পাথ Setup Python App পেজে দেখাবে):
```bash
cd ~/homelabbd/homelab_django && ~/virtualenv/homelabbd/homelab_django/3.8/bin/python manage.py cleanup_files >> ~/cleanup.log 2>&1
```
আগে দেখতে চাইলে কী মুছবে: `python manage.py cleanup_files --dry-run`। দিনের সংখ্যা বদলাতে `.env`-এ `REPORT_RETENTION_DAYS` ও `PRESCRIPTION_RETENTION_DAYS`।

## কোড আপডেট করার নিয়ম
```bash
cd ~/homelabbd && git pull
source <virtualenv activate কমান্ড>
cd homelab_django
pip install -r requirements.txt
python manage.py migrate
python manage.py collectstatic --noinput
```
তারপর Setup Python App থেকে **Restart**।

## স্টাফদের 2FA (লগইনের দ্বিতীয় ধাপ)
প্রতিটি স্টাফ অ্যাকাউন্টে প্রথম লগইনের পর একটি QR কোড আসে। ফোনে Google Authenticator বা Microsoft Authenticator দিয়ে স্ক্যান করে অ্যাপের ৬ অঙ্কের কোড দিন, তারপর ১০টি ব্যাকআপ কোড কাগজে লিখে রাখুন।
- **আপডেটের পরপরই** নিজের ও সব স্টাফের 2FA চালু করে ফেলুন। চালু হওয়ার আগ পর্যন্ত শুধু পাসওয়ার্ড জানলেই কেউ নিজের ফোন যোগ করতে পারে।
- **স্টাফের ফোন হারালে:** অফিস প্যানেল > ব্যবহারকারী > নাম বাছুন > "2FA রিসেট করুন"।
- **আপনার নিজের ফোন ও ব্যাকআপ কোড দুটোই হারালে:** Terminal-এ `python manage.py reset_2fa 01XXXXXXXXX`।
- কোড বারবার না মিললে ফোনের সময় "Automatic" করা আছে কি না দেখুন।

## SSL
cPanel > **SSL/TLS Status** > **Run AutoSSL**। SSL চালু হওয়ার আগে পরীক্ষা করতে চাইলে `.env`-এ সাময়িকভাবে `SECURE_SSL_REDIRECT=False` দিন।

## ব্যাকআপ
cPanel > **Backup** থেকে নিয়মিত MySQL ডাটাবেস, `media/` ও `private_media/` ফোল্ডারের ব্যাকআপ নিন।

## লগ ফাইল
DEBUG=False অবস্থায় সাইটের ভুল আর সতর্কবার্তা `homelab_django/logs/homelab.log`-এ লেখা হয় (১ MB হলে নতুন ফাইল, শেষ ৫টি থাকে)। কিছু ঠিকমতো না চললে আগে এই ফাইলটা দেখুন:
```bash
tail -50 ~/homelabbd/homelab_django/logs/homelab.log
```

## সমস্যা হলে
- সাইট খুললে "Incomplete response" বা 500: `homelab_django/stderr.log` দেখুন। তাতে কিছু না থাকলে `homelab_django/logs/homelab.log` দেখুন। আসল ডোমেইনে `DEBUG=True` লিখলেও কাজ করে না, যাতে ভেতরের তথ্য বাইরে না যায়।
- `mysqlclient` ইনস্টল নিয়ে ভাববেন না: আমরা PyMySQL ব্যবহার করি, কম্পাইল লাগে না।


---

# চালুর চেকলিস্ট (Go-live)

পুরনো সাইট থেকে নতুন সাইটে যাওয়ার আগে ও পরে এগুলো একে একে মিলিয়ে নিন।

## ক. চালুর আগে (পুরনো সাইট তখনো চলছে)
1. **সাবডোমেইনে পরীক্ষা:** প্রথমে `new.homelabbd.com`-এর মতো একটি সাবডোমেইনে উপরের ধাপ ১-৬ করুন। `.env`-এর `ALLOWED_HOSTS` ও `CSRF_TRUSTED_ORIGINS`-এ সাবডোমেইনটিও যোগ করুন।
2. **`.env` যাচাই:**
   - `DEBUG=False`
   - নতুন `SECRET_KEY`
   - `SITE_URL=https://homelabbd.com` (SMS-এর লিংকে এটাই বসে)
   - `SMS_ENABLED=True`, সাথে `BULK_SMS_API_KEY` ও `BULK_SMS_SENDER_ID`
   - ইমেইলে কোড পাঠাতে: cPanel > Email Accounts-এ `no-reply@আপনার-ডোমেইন` খুলুন, তারপর Connect Devices থেকে Outgoing Server দেখে `EMAIL_ENABLED=True`, `EMAIL_HOST`, `EMAIL_PORT=465`, `EMAIL_HOST_USER` ও `EMAIL_HOST_PASSWORD` দিন। যাচাই: `python manage.py sendtestemail নিজের@ইমেইল`। মেইল স্প্যামে গেলে cPanel > Email Deliverability-তে SPF ও DKIM ঠিক করুন।
3. **নিরাপত্তা যাচাই:** Terminal-এ `python manage.py check --deploy` চালান। শুধু `SECURE_HSTS_*` নিয়ে সতর্কবার্তা থাকলে ঠিক আছে (নিচে ঘ দেখুন)।
4. **অফিস প্যানেল (`/office/`)-এ প্রাথমিক তথ্য:**
   - **স্টাফ অ্যাকাউন্ট:** প্রত্যেকের জন্য আলাদা অ্যাকাউন্ট খুলুন, ঠিক রোল দিন (admin, account_admin, hr_admin, provider ইত্যাদি) আর "Staff status" টিক দিন। সংগ্রহকারীর রোল `provider` (তাঁদের Staff status লাগবে না)।
   - **ল্যাব ও দাম:** প্রতিটি ল্যাবের B2C ও B2B দাম মিলিয়ে নিন। সাইট সিড ডাটা থেকে শুরু হয়, তাই হালনাগাদ রেট লিস্ট দেখে ঠিক করুন।
   - **সাইট সেটিং:** Collection charge, Hard copy charge, Material cost, Provider fee।
   - **খরচের খাত, বিভাগ, পদবি, কর্মচারী।**
   - **ব্যানার ও ছবি:** পুরনো ছবিগুলো রিপোতে নেই, অফিস প্যানেল থেকে আবার আপলোড করুন।
5. **পুরো একটি অর্ডার হাতে চালিয়ে দেখুন:**
   - নিজের নম্বরে সাইনআপ করুন (OTP SMS আসে কি না দেখুন)।
   - কার্ট > চেকআউট করুন। স্টাফ প্যানেলে নোটিফিকেশনের শব্দ আসে কি না দেখুন।
   - পেমেন্ট নিন, সংগ্রহকারী দিন। সংগ্রহকারীর ফোনে SMS আসে কি না, আর "আমার সংগ্রহ" পেজ খোলে কি না দেখুন।
   - রিপোর্ট আপলোড করে "রিপোর্ট পাঠান" দিন। SMS-এর লিংক খুলে রিপোর্ট ডাউনলোড হয় কি না দেখুন।
   - ল্যাব বিল দিন, তারপর আয়-ব্যয় বিবরণী মিলিয়ে দেখুন।
   - শেষে পরীক্ষার অর্ডারটি বাতিল করুন।
6. **Cron Job** যোগ করুন (উপরের "প্রতিদিনের পরিষ্কার" অংশ দেখুন)।

## খ. চালুর দিন
1. ব্যস্ত সময় এড়িয়ে চলুন, যেমন রাত ১০টার পর।
2. cPanel > **Setup Python App**-এ Application URL মূল ডোমেইনে (`homelabbd.com`) দিন। ডোমেইন অন্য হোস্টে থাকলে DNS-এর A রেকর্ড এই সার্ভারের IP-তে বদলান (ছড়াতে কয়েক ঘণ্টা লাগতে পারে)।
3. **AutoSSL** চালান, তারপর `https://homelabbd.com` খুলে দেখুন।
4. **পুরনো লিংক কাজ করছে কি না দেখুন:**
   - `/cart-details` খুললে নতুন কার্টে যায় কি না।
   - `/report-login?...` খুললে নতুন ট্র্যাক পেজে যায় কি না।
   - `/diagnostic/...` আর `/package/...` লিংক আগের মতোই খোলে কি না।
5. **Google Search Console**-এ `https://homelabbd.com/sitemap.xml` জমা দিন।
6. ফেসবুক পেজের "ওয়েবসাইট" লিংক আর পিন করা পোস্ট মিলিয়ে নিন।

## গ. চালুর পর প্রথম সপ্তাহ
- প্রতিদিন একবার `logs/homelab.log` দেখুন।
- প্রথম কয়েকটি আসল অর্ডার শুরু থেকে শেষ পর্যন্ত নিজে দেখে নিন।
- cPanel > Backup থেকে প্রথম পূর্ণ ব্যাকআপ নামিয়ে রাখুন।

## ঘ. এক সপ্তাহ পর (SSL ঠিক থাকলে)
`.env`-এ `SECURE_HSTS_SECONDS=31536000` দিয়ে Restart করুন। এরপর ব্রাউজার সবসময় https ব্যবহার করবে।

> ⚠️ এটা দিলে পরে SSL বন্ধ করা যায় না, তাই আগে নিশ্চিত হয়ে নিন।
