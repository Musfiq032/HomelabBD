"""পুরনো ক্যাটালগের লেখা ঠিক করার তালিকা। 0002 মাইগ্রেশন (লাইভ ডাটাবেস) আর seed_catalog (নতুন ডাটাবেস) দুটোই এটি পড়ে।

এখানে শুধু নাম ও বিবরণ বদলায়; slug বদলায় না, তাই পুরনো লিংক চলতে থাকে।
"""
import re

# আগের নাম -> নতুন নাম: বানান ভুল, আর পুরোটা বড় হাতের অক্ষরে লেখা নাম
SERVICE_NAMES = {
    "Cardiac Prodile (Trop I, CPK, CK-MB)": "Cardiac Profile (Trop I, CPK, CK-MB)",
    "Cardiac Prodile Advance (Trop I, CPK, CK-MB, Pro BNP)": "Cardiac Profile Advance (Trop I, CPK, CK-MB, Pro BNP)",
    "Anti Phospholipid Antiobdy IgG* IgM": "Anti Phospholipid Antibody IgG, IgM",
    "Anti Phospholipid Antiobdy IgM*": "Anti Phospholipid Antibody IgM",
    "Periferal Blood Film / PBF": "Peripheral Blood Film / PBF",
    "Platelete Count": "Platelet Count",
    "Beta 2 Microglubulin*": "Beta 2 Microglobulin",
    "Calorie Function Test/ Calorie Deprivassion Test": "Calorie Function Test / Calorie Deprivation Test",
    "ENA Profile (Qualititive)*": "ENA Profile (Qualitative)",
    "Human Papiloma virus (HPV) DNA*": "Human Papillomavirus (HPV) DNA",
    "Karyotyping For Ambiguous Genetalia*": "Karyotyping for Ambiguous Genitalia",
    "Serum Phosphorous/Inorganic PO4": "Serum Phosphorus / Inorganic PO4",
    "Erythropoietin Serum*(EPO)": "Erythropoietin Serum (EPO)",
    "Swab For C/s": "Swab for C/S",
    "ALLERGY PANEL - DRUG*": "Allergy Panel - Drug",
    "ALLERGY PANEL - FOOD PLUS DRUG*": "Allergy Panel - Food plus Drug",
    "ALLERGY PANEL - FOOD PLUS INHALANT*": "Allergy Panel - Food plus Inhalant",
    "ALLERGY PANEL - FOOD PLUS NON-VEG*": "Allergy Panel - Food plus Non-veg",
    "ALLERGY PANEL - FOOD, INHALANT PLUS DRUG*": "Allergy Panel - Food, Inhalant plus Drug",
    "ALLERGY PANEL - FOOD, INHALANT PLUS NON-VEG*": "Allergy Panel - Food, Inhalant plus Non-veg",
    "ALLERGY PANEL - FOOD, INHALANT, NON-VEG PLUS DRUG*": "Allergy Panel - Food, Inhalant, Non-veg plus Drug",
    "ALLERGY PANEL - INHALANT*": "Allergy Panel - Inhalant",
    "ALLERGY PANEL - NON-VEG*": "Allergy Panel - Non-veg",
    "ALLERGY PANEL-FOOD*": "Allergy Panel - Food",
    "ANA SCREENING (IMMUNOFLUORESCENCE)*": "ANA Screening (Immunofluorescence)",
    "ANTI DEAMIDATED GLIADIN PEPTIDE - IGA*": "Anti Deamidated Gliadin Peptide - IgA",
    "ANTI DEAMIDATED GLIADIN PEPTIDE - IGG*": "Anti Deamidated Gliadin Peptide - IgG",
    "ANTI HEPATITIS A VIRUS (HAV) - IGG*": "Anti Hepatitis A Virus (HAV) - IgG",
    "ANTI SCL - 70 ANTIBODY *": "Anti Scl-70 Antibody",
    "APOLIPOPROTEIN - B (APO-B)*": "Apolipoprotein B (APO-B)",
    "BACTERIAL LATEX AGGLUTINATION*": "Bacterial Latex Agglutination",
    "BACTERIAL MENINGITIS SCREEN by CSF*": "Bacterial Meningitis Screen by CSF",
    "BENCE JONES PROTEIN, URINE*": "Bence Jones Protein, Urine",
    "BONE PROFILE-A*": "Bone Profile-A",
    "BONE PROFILE-B*": "Bone Profile-B",
    "BONE PROFILE-C*": "Bone Profile-C",
    "BONE PROFILE-M*": "Bone Profile-M",
    "CARDIAC RISK MARKERS*": "Cardiac Risk Markers",
    "CERVICAL SCREENING PANEL-1*": "Cervical Screening Panel-1",
    "CERVICAL SCREENING PANEL-2*": "Cervical Screening Panel-2",
    "COAGULATION PROFILE-1": "Coagulation Profile-1",
    "COAGULATION PROFILE-2": "Coagulation Profile-2",
    "COAGULATION PROFILE-3": "Coagulation Profile-3",
    "COMPLETE VITAMINS PROFILE*": "Complete Vitamins Profile",
    "CRYPTOCOCCUS Antigen Rapid": "Cryptococcus Antigen Rapid",
    "FACTOR IX*": "Factor IX",
    "FACTOR VII*": "Factor VII",
    "FACTOR VIII*": "Factor VIII",
    "FACTOR-V*": "Factor V",
    "FEMALE INFERTILITY PROFILE*": "Female Infertility Profile",
    "FEVER PLUS PROFILE": "Fever Plus Profile",
    "FEVER PROFILE": "Fever Profile",
    "FOOD INTOLERANCE PROFILE*": "Food Intolerance Profile",
    "GLUCAGON": "Glucagon",
    "HEPATITIS PANEL*": "Hepatitis Panel",
    "HIGH RISK HPV GENOTYPING*": "High Risk HPV Genotyping",
    "INFERTILITY PROFILE - M*": "Infertility Profile-M",
    "INFERTILITY PROFILE-A*": "Infertility Profile-A",
    "INFERTILITY PROFILE-B*": "Infertility Profile-B",
    "INFERTILITY PROFILE-C*": "Infertility Profile-C",
    "Jo-1 ANTIBODY*": "Jo-1 Antibody",
    "LUPUS ANTICOAGULANT TEST (aPTT-LA)*": "Lupus Anticoagulant Test (aPTT-LA)",
    "MTHFR (METHYLENE TETRAHYDROFOLATE REDUCTASE) GENE MUTATION":
        "MTHFR (Methylenetetrahydrofolate Reductase) Gene Mutation",
    "PREMARITAL PROFILE*": "Premarital Profile",
    "PUS for - C/S": "Pus for C/S",
    "PUS for AFB Stain": "Pus for AFB Stain",
    "PUS for Gram stain": "Pus for Gram Stain",
    "Sm (SMITH) ANTIBODY, IgG*": "Sm (Smith) Antibody, IgG",
    "Specific IGE (60 PARAMETER)": "Specific IgE (60 Parameter)",
    "THYROID PROFILE - ADVANCE": "Thyroid Profile - Advance",
    "THYROID PROFILE - C": "Thyroid Profile-C",
    "THYROID PROFILE PLUS": "Thyroid Profile Plus",
}

PACKAGE_NAMES = {
    "Child care basic": "Child Care Basic",
    "Fever screening": "Fever Screening",
    "Health Checkup For Female 40 Years ABOVE": "Health Checkup for Women 40+",
    "Health Checkup For male ABOVE 40 years": "Health Checkup for Men 40+",
    "Pregnancy Profile checkup": "Pregnancy Profile Checkup",
}

# slug -> (আগের বিবরণের শুরু, প্যাকেজের টেস্টগুলো, নতুন বিবরণ)।
# আগের লেখা ও টেস্টের তালিকা দুটোই মিললে তবেই বদলায়, যাতে অ্যাডমিনে করা পরিবর্তন মুছে না যায়।
PACKAGE_TEXTS = {
    "basic-health-package-1": (
        "The Basic Health Package is a preventive", {"CBC", "RBS (Random Blood Sugar)", "Serum Creatinine"},
        "তিনটি রক্তের টেস্ট একসাথে। CBC-তে রক্তের কোষ ও হিমোগ্লোবিন, RBS-এ নমুনা দেওয়ার সময়ের রক্তের সুগার, "
        "আর Serum Creatinine-এ কিডনির কাজ সম্পর্কে ধারণা পাওয়া যায়।\n\n"
        "কোলেস্টেরল, লিভার ও প্রস্রাবের পরীক্ষা এই প্যাকেজে নেই। সেগুলো লাগলে Complete Health Checkup দেখুন।"),
    "child-care-basic": (
        "A child basic health care test includes", {"Bilirubin - Total", "Blood Group & RH Factor", "CBC"},
        "শিশুর তিনটি রক্তের টেস্ট একসাথে। CBC-তে রক্তের কোষ ও হিমোগ্লোবিন, Blood Group & RH Factor-এ রক্তের গ্রুপ, "
        "আর Bilirubin-এ জন্ডিসের সাথে সম্পর্কিত উপাদানের মাত্রা জানা যায়।\n\n"
        "এটি শুধু রক্ত পরীক্ষা। ওজন, উচ্চতা, দৃষ্টি বা শ্রবণ পরীক্ষা এতে নেই।"),
    "complete-health-checkup": (
        "A Complete Health Checkup is a comprehensive",
        {"CBC", "Lipid Profile", "Liver Function Test (LFT)", "RBS (Random Blood Sugar)", "Serum Creatinine", "Urine RME"},
        "রক্ত ও প্রস্রাবের ছয়টি টেস্ট একসাথে: রক্তের কোষ (CBC), কোলেস্টেরল ও চর্বি (Lipid Profile), লিভার (LFT), "
        "রক্তের সুগার (RBS), কিডনি (Serum Creatinine) ও প্রস্রাব (Urine RME)।\n\n"
        "থাইরয়েডের টেস্ট এই প্যাকেজে নেই। লাগলে TSH আলাদা করে যোগ করতে পারেন।"),
    "dengue-and-chikungunya-screening-1": (
        "Dengue is a mosquito-borne viral",
        {"CBC", "Dengue Antibody (IgG & IgM)", "Dengue NS1 Antigen", "ICT for Chikungunya: (IgG & IgM)"},
        "ডেঙ্গু ও চিকুনগুনিয়া দুটোই মশাবাহিত ভাইরাস জ্বর। এই প্যাকেজে ডেঙ্গুর দুটি টেস্ট (NS1 Antigen, IgG ও IgM "
        "Antibody), চিকুনগুনিয়ার একটি টেস্ট, আর রক্তের কোষ দেখার জন্য CBC আছে।\n\n"
        "জ্বরের কত নম্বর দিনে কোন টেস্ট করাবেন, তা আপনার চিকিৎসকের কাছে জেনে নিন।"),
}

# যেগুলোর নমুনা সাধারণত চিকিৎসক বা ক্লিনিকে নিতে হয়: শরীরের তরল, পুঁজ, সোয়াব, স্মিয়ার, ত্বক-চুল-নখ,
# আর তত্ত্বাবধানে করা উদ্দীপনা/দমন টেস্ট। কফ রোগী নিজেই দিতে পারেন, তাই সেটি নেই।
_CALL = re.compile(r"^(ascitic|pleural|synovial) fluid|^fluid |\bcsf\*?$|^pus |swab|smear|^skin scraping|^hair pluck"
                   r"|^nail clip|^tracheal|hpv|^mtb pcr|growth hormone (stimulation|suppression)|^calor(ie|y) ", re.I)


def clean_service_name(name):
    if name in SERVICE_NAMES:
        return SERVICE_NAMES[name]
    if "*" not in name:
        return name
    return re.sub(r"\s+", " ", re.sub(r"\s*\*", "", name)).strip()


def is_call_only(name):
    return bool(_CALL.search(name))


def package_text(slug, text, test_names):
    """প্যাকেজের নতুন বিবরণ; আগের লেখা বা টেস্টের তালিকা না মিললে যা ছিল তা-ই।"""
    start, tests, new = PACKAGE_TEXTS.get(slug, ("", None, ""))
    return new if tests == set(test_names) and text.startswith(start) else text


def clean_catalog(Service, Package):
    """ডাটাবেসে থাকা ক্যাটালগে ওপরের সব পরিবর্তন বসায়। নতুন নামে অন্য টেস্ট আগে থেকেই থাকলে সেটি ছেড়ে দেয়।"""
    for model, new_name in ((Service, clean_service_name), (Package, lambda n: PACKAGE_NAMES.get(n, n))):
        for pk, old in list(model.objects.values_list("pk", "name")):
            new = new_name(old)
            if new != old and not model.objects.filter(name=new).exclude(pk=pk).exists():
                model.objects.filter(pk=pk).update(name=new)
    call = [pk for pk, name in Service.objects.values_list("pk", "name") if is_call_only(name)]
    Service.objects.filter(pk__in=call).update(call_only=True)
    for p in Package.objects.filter(slug__in=PACKAGE_TEXTS):
        new = package_text(p.slug, p.description, p.services.values_list("name", flat=True))
        if new != p.description:
            Package.objects.filter(pk=p.pk).update(description=new)
