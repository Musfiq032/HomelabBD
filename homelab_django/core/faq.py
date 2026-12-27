"""প্রশ্নোত্তর পেজের সব প্রশ্ন। নতুন প্রশ্ন যোগ করতে শুধু এই ফাইলে একটি লাইন বসালেই হয়।

প্রতিটি প্রশ্ন: (ঠিকানার নাম, পাশের ছবি, প্রশ্ন, উত্তর, খোঁজার বাড়তি শব্দ, (লিংকের লেখা, পেজ) বা None)।
পাশের ছবিগুলো templates/core/_faq_info.html-এ: fast, slots, area, pay, cost, report, rx।
"""
from django.conf import settings
from django.urls import reverse

from orders.cart import setting_amount


def bn(number):
    return str(number).translate(str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯"))


def faq_groups():
    collection = f'৳{setting_amount("Collection charge", "200"):.0f}'
    material = f'৳{setting_amount("Material cost", "50"):.0f}'
    hard_copy = f'৳{setting_amount("Hard copy charge", "100"):.0f}'
    groups = [
        ("booking", "বুকিং", "cal", [
            ("area", "area", "কোন কোন এলাকায় সেবা দেন?",
             "বর্তমানে ঢাকা শহরের বেশিরভাগ এলাকায়। আপনার এলাকা নিশ্চিত হতে বুক করার আগে কল করুন।",
             "dhaka area location ঠিকানা জায়গা", None),
            ("time", "slots", "নমুনা নিতে কখন আসবেন?",
             "সকাল ৮টা থেকে রাত ৮টার মধ্যে আপনার বেছে নেওয়া দুই ঘণ্টার সময়ে। আজকের জন্য বুক করলে অন্তত দুই ঘণ্টা পরের সময় নিতে হয়।",
             "time slot সময় কয়টা", None),
            ("which-test", "rx", "কোন টেস্ট লাগবে বুঝতে পারছি না, কী করব?",
             "প্রেসক্রিপশনের ছবি পাঠান। আমাদের টিম দেখে ফোন করে টেস্ট ও দাম জানাবে।",
             "prescription doctor ডাক্তার", ("প্রেসক্রিপশন দিন", "orders:upload_prescription")),
            ("account", "rx", "অর্ডার করতে কি অ্যাকাউন্ট লাগে?",
             "ওয়েবসাইটে অর্ডার করতে লাগে। নাম আর মোবাইল নম্বর দিলে SMS-এ কোড যায়, সেটি দিলেই অ্যাকাউন্ট হয়ে যায়। প্রেসক্রিপশন পাঠাতে অ্যাকাউন্ট লাগে না।",
             "login signup account otp code লগইন", ("নতুন অ্যাকাউন্ট খুলুন", "accounts:signup")),
            ("many", "cost", "একসাথে কয়েকটি টেস্ট নেওয়া যায়?",
             "হ্যাঁ। একটি অর্ডারে যত খুশি টেস্ট আর একটি প্যাকেজ নেওয়া যায়, সব পরীক্ষা হয় একই ল্যাবে। কালেকশন চার্জ একবারই লাগে।",
             "multiple package প্যাকেজ অনেক", ("সব টেস্ট দেখুন", "catalog:service_list")),
        ]),
        ("sample", "নমুনা", "drop", [
            ("fasting", "fast", "খালি পেটে থাকতে হবে কি?",
             "কিছু টেস্টে (যেমন Fasting Blood Sugar, Lipid Profile) ৮ থেকে ১২ ঘণ্টা খালি পেটে থাকতে হয়। বুক করার সময় আমাদের টিম জানিয়ে দেবে।",
             "fasting খাওয়া না খেয়ে", None),
            ("what-sample", "rx", "কোন টেস্টে কী নমুনা লাগে?",
             "প্রতিটি টেস্টের পেজে লেখা আছে রক্ত, প্রস্রাব না অন্য কিছু লাগবে, আর কোন পাত্রে নেওয়া হয়।",
             "sample blood urine রক্ত প্রস্রাব", ("টেস্ট খুঁজুন", "catalog:service_list")),
        ]),
        ("report", "রিপোর্ট", "report", [
            ("get-report", "report", "রিপোর্ট কীভাবে পাব?",
             "অনলাইনে অর্ডার আইডি ও মোবাইল নম্বর দিয়ে, অথবা হার্ড কপি হাতে। রিপোর্ট তৈরি হলে মোবাইলে SMS যায়।",
             "report download pdf ডাউনলোড", ("রিপোর্ট খুঁজুন", "orders:track")),
            ("report-login", "report", "রিপোর্ট দেখতে কি লগইন লাগে?",
             "না। অর্ডার আইডি আর অর্ডারে দেওয়া মোবাইল নম্বর থাকলেই হয়।",
             "login account", ("রিপোর্ট খুঁজুন", "orders:track")),
            ("report-days", "report", "রিপোর্ট অনলাইনে কত দিন থাকে?",
             f"{bn(settings.REPORT_RETENTION_DAYS)} দিন। নিরাপত্তার জন্য এরপর মুছে যায়, তাই পাওয়ার পর নামিয়ে রাখুন।",
             "retention delete মুছে", None),
            ("hard-copy", "cost", "হার্ড কপি নিতে কি বাড়তি টাকা লাগে?",
             f"হ্যাঁ, হার্ড কপির জন্য {hard_copy} যোগ হয়। অনলাইন কপিতে কোনো চার্জ নেই।",
             "hard copy print কাগজ ছাপা", None),
            ("explain", "report", "রিপোর্টের ফলাফল কি আপনারা ব্যাখ্যা করেন?",
             "না। রিপোর্টের ফলাফল বুঝতে ও চিকিৎসার জন্য অবশ্যই আপনার চিকিৎসকের পরামর্শ নিন।",
             "doctor result ডাক্তার", None),
        ]),
        ("cost", "খরচ", "cart", [
            ("payment", "pay", "কীভাবে পেমেন্ট করব?",
             "ক্যাশ, বিকাশ বা রকেটে। নমুনা নেওয়ার সময় পরিশোধ করতে পারবেন।",
             "payment bkash rocket cash নগদ টাকা", None),
            ("extra", "cost", "টেস্টের দামের বাইরে আর কী খরচ আছে?",
             f"কালেকশন চার্জ {collection} আর ম্যাটেরিয়াল খরচ {material}। এক অর্ডারে যত টেস্টই নিন, এগুলো একবারই লাগে।",
             "charge cost price চার্জ দাম", None),
        ]),
        ("privacy", "তথ্যের নিরাপত্তা", "lock", [
            ("rx-days", "rx", "আমার প্রেসক্রিপশন কত দিন রাখেন?",
             f"{bn(settings.PRESCRIPTION_RETENTION_DAYS)} দিন। এরপর ফাইলটি মুছে ফেলা হয়।",
             "prescription privacy delete গোপনীয়তা", ("গোপনীয়তা নীতি", "core:privacy")),
        ]),
    ]
    return [{"key": key, "title": title, "icon": icon, "items": [
        {"key": k, "panel": panel, "q": q, "a": a, "words": words,
         "link": {"text": link[0], "url": reverse(link[1])} if link else None}
        for k, panel, q, a, words, link in rows]} for key, title, icon, rows in groups]
