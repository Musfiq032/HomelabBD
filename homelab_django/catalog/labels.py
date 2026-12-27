"""ডাটাবেসের ইংরেজি নামের বাংলা, শুধু দেখানোর জন্য। ডাটাবেসে নাম ইংরেজিই থাকে, তাই ইংরেজি সার্চ আগের মতোই চলে।

অ্যাডমিনে নতুন গ্রুপ যোগ করলে তার নাম যেমন লেখা তেমনই দেখায়; বাংলা চাইলে নিচে একটি লাইন যোগ করুন।
"""
import re

GROUPS = {
    "Allergy Tests": "এলার্জি",
    "Anemia Profile": "রক্তশূন্যতা",
    "Arthritis Disease": "বাত ও জয়েন্ট",
    "Auto-Immune Dysfunctions": "অটোইমিউন রোগ",
    "Biochemistry": "বায়োকেমিস্ট্রি",
    "Cancer Markers": "ক্যান্সার মার্কার",
    "Clinical Pathology": "ক্লিনিক্যাল প্যাথলজি",
    "Coagulation": "রক্ত জমাট বাঁধা",
    "Diabetes": "ডায়াবেটিস",
    "Endocrine and metabolic disorder": "হরমোন ও বিপাক",
    "Heart Disease": "হার্ট",
    "Hematology": "রক্তের কোষ",
    "Immunology": "রোগ প্রতিরোধ ক্ষমতা",
    "Infectious Diseases": "সংক্রমণ",
    "Kidney Disease": "কিডনি",
    "Liver Disease": "লিভার",
    "Microbiology Tests": "জীবাণু পরীক্ষা",
    "Others": "অন্যান্য",
    "PCR": "PCR",
    "Reproductive Tests": "প্রজনন স্বাস্থ্য",
    "Serology": "সেরোলজি",
    "Serum Electrolytes": "ইলেক্ট্রোলাইট",
    "Thalassemia": "থ্যালাসেমিয়া",
    "Thyroid Disorders": "থাইরয়েড",
    "Urine/Stool Sample": "প্রস্রাব ও মল",
    "Vitamins": "ভিটামিন",
    # প্যাকেজের ধরন
    "Child Care": "শিশু",
    "Covid checkup": "কোভিড",
    "Fever Checkup": "জ্বর",
    "Health Checkup": "সাধারণ চেকআপ",
    "Women's Care": "নারীস্বাস্থ্য",
}

_SAMPLES = [
    (r"edta|serum|citrat|fluoride|heparin|plasma|blood", "রক্ত"),
    (r"24 ?h.*urine", "২৪ ঘণ্টার প্রস্রাব"), (r"urine", "প্রস্রাব"), (r"stool", "মল"), (r"sputum", "কফ"),
    (r"swab", "সোয়াব"), (r"smear", "স্মিয়ার"), (r"\bpus\b", "পুঁজ"), (r"csf", "মেরুদণ্ডের তরল (CSF)"),
    (r"fluid", "শরীরের তরল"), (r"hair", "চুল"), (r"nail", "নখ"), (r"skin", "ত্বকের নমুনা"),
    (r"aspirate", "শ্বাসনালির নমুনা"),
]


def sample_label(text):
    """"EDTA Blood" -> "রক্ত", "Serum/Fluid" -> "রক্ত বা শরীরের তরল"। চেনা না গেলে যা লেখা তা-ই।"""
    low, found = text.lower(), []
    for pattern, label in _SAMPLES:
        if re.search(pattern, low) and not (label == "প্রস্রাব" and "২৪ ঘণ্টার প্রস্রাব" in found):
            found.append(label)
    return (" বা " if "/" in text else " ও ").join(found) or text
