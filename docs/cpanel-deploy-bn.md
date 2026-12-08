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

## SSL
cPanel > **SSL/TLS Status** > **Run AutoSSL**। SSL চালু হওয়ার আগে পরীক্ষা করতে চাইলে `.env`-এ সাময়িকভাবে `SECURE_SSL_REDIRECT=False` দিন।

## ব্যাকআপ
cPanel > **Backup** থেকে নিয়মিত MySQL ডাটাবেস, `media/` ও `private_media/` ফোল্ডারের ব্যাকআপ নিন।

## সমস্যা হলে
- সাইট খুললে "Incomplete response" বা 500: `homelab_django/stderr.log` দেখুন, অথবা সাময়িকভাবে `.env`-এ `DEBUG=True` দিয়ে Restart করুন (কাজ শেষে আবার False)।
- `mysqlclient` ইনস্টল নিয়ে ভাববেন না: আমরা PyMySQL ব্যবহার করি, কম্পাইল লাগে না।
