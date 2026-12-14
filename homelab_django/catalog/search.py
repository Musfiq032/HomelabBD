"""টেস্ট সার্চ: বাংলায় লিখলেও খুঁজে পাওয়া।

টেস্টের নাম ইংরেজিতে, কিন্তু অনেক কাস্টমার "সুগার" বা "থাইরয়েড" লিখে খোঁজেন।
তাই বাংলা শব্দকে ইংরেজি খোঁজার শব্দে বদলে নিই। নতুন শব্দ লাগলে নিচের তালিকায় যোগ করুন।
"""
import re
import unicodedata

from django.db.models import Q

# বাংলা শব্দ (বা শব্দের শুরু) -> যে ইংরেজি শব্দগুলো দিয়ে খুঁজব
BANGLA_TERMS = {
    "থাইরয়েড": ["thyroid", "tsh", "t3", "t4"],
    "থাইরোয়েড": ["thyroid", "tsh", "t3", "t4"],
    "সুগার": ["sugar", "glucose", "hba1c", "rbs", "fbs"],
    "ডায়াবেটিস": ["diabet", "glucose", "hba1c", "sugar"],
    "ডেঙ্গু": ["dengue"],
    "ডেঙ্গি": ["dengue"],
    "চিকুনগুনিয়া": ["chikungunya"],
    "টাইফয়েড": ["typhoid", "widal"],
    "ম্যালেরিয়া": ["malaria"],
    "কিডনি": ["kidney", "creatinine", "urea", "uric"],
    "ক্রিয়েটিনিন": ["creatinine"],
    "লিভার": ["liver", "lft", "sgpt", "sgot", "bilirubin"],
    "জন্ডিস": ["bilirubin", "hbsag", "hepatitis"],
    "হেপাটাইটিস": ["hepatitis", "hbsag", "hcv"],
    "কোলেস্টেরল": ["lipid", "cholesterol"],
    "কোলেস্টেরোল": ["lipid", "cholesterol"],
    "চর্বি": ["lipid", "cholesterol", "triglyceride"],
    "হার্ট": ["heart", "troponin", "ck-mb", "lipid"],
    "হৃদ": ["heart", "troponin", "ck-mb"],
    "রক্ত": ["cbc", "blood", "hemoglobin", "esr"],
    "হিমোগ্লোবিন": ["hemoglobin"],
    "রক্তশূন্যতা": ["anemia", "hemoglobin", "ferritin", "iron"],
    "আয়রন": ["iron", "ferritin", "tibc"],
    "প্রস্রাব": ["urine"],
    "ইউরিন": ["urine"],
    "পায়খানা": ["stool"],
    "মল": ["stool"],
    "ভিটামিন": ["vitamin"],
    "ক্যালসিয়াম": ["calcium"],
    "ইউরিক": ["uric"],
    "বাত": ["uric", "rheumat", "ra factor", "arthritis"],
    "বাতজ্বর": ["rheumat", "aso"],
    "গর্ভ": ["pregnan", "hcg"],
    "প্রেগন্যান্সি": ["pregnan", "hcg"],
    "হরমোন": ["hormone"],
    "ক্যান্সার": ["cancer", "psa", "cea", "ca-125", "afp"],
    "এলার্জি": ["allergy", "ige"],
    "অ্যালার্জি": ["allergy", "ige"],
    "থ্যালাসেমিয়া": ["thalass", "electrophoresis"],
    "করোনা": ["covid", "sars"],
    "কোভিড": ["covid", "sars"],
    "যক্ষ্মা": ["tuberculosis", "mantoux", "afb"],
    "ইলেক্ট্রোলাইট": ["electrolyte"],
    "লবণ": ["electrolyte", "sodium"],
}


# এই ছোট শব্দগুলো অন্য শব্দের ভেতরেও থাকে ("কমলা"-তে "মল"), তাই শুধু পুরো শব্দ মিললে ধরি
# (বিভক্তিসহ: "মলের", "বাতে")
WHOLE_WORD_ONLY = {"মল", "বাত"}
SUFFIXES = ("", "ের", "এর", "র", "ে", "য়ের")
# সার্চের লেখা এগুলো দিয়ে শব্দে ভাঙি
WORD_SPLIT = re.compile(r"[\s,.;:!?/\\()\[\]\-।\"'‘’“”]+")
# এর চেয়ে ছোট ইংরেজি কোড ("ige", "iron") অন্য শব্দের ভেতরেও থাকে ("digestive", "environment"),
# তাই সেগুলো শুধু নামের কোনো শব্দের শুরুতে মিললে ধরি
SHORT_CODE_LEN = 4


def _bangla_matches(query):
    words = [w for w in WORD_SPLIT.split(unicodedata.normalize("NFC", query)) if w]
    for bangla, english in BANGLA_TERMS.items():
        key = unicodedata.normalize("NFC", bangla)
        if bangla in WHOLE_WORD_ONLY:
            hit = any(w == key + unicodedata.normalize("NFC", suf) for w in words for suf in SUFFIXES)
        else:
            hit = any(w.startswith(key) for w in words)  # "রক্তশূন্যতা", "সুগারের" ইত্যাদিও ধরি
        if hit:
            yield from english


def _word_start_q(term):
    q = Q(name__istartswith=term) | Q(group__name__istartswith=term) | Q(description__istartswith=term)
    for sep in (" ", "(", "-", "/", ".", ","):
        q |= (Q(name__icontains=sep + term) | Q(group__name__icontains=sep + term)
              | Q(description__icontains=sep + term))
    return q


def search_q(query):
    """সার্চের লেখা থেকে একটি Q বানায়: নাম, বিবরণ বা গ্রুপের নামে মিলবে।
    বাংলা শব্দ থাকলে তার ইংরেজি শব্দগুলো দিয়েও খোঁজে।"""
    q = Q(name__icontains=query) | Q(description__icontains=query) | Q(group__name__icontains=query)
    for t in set(_bangla_matches(query)):
        if len(t) <= SHORT_CODE_LEN:
            q |= _word_start_q(t)
        else:
            q |= Q(name__icontains=t) | Q(description__icontains=t) | Q(group__name__icontains=t)
    return q
