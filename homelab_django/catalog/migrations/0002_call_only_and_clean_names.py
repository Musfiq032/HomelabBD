from django.db import migrations, models

from catalog.cleanup import clean_catalog


def forwards(apps, schema_editor):
    clean_catalog(apps.get_model("catalog", "Service"), apps.get_model("catalog", "Package"))


class Migration(migrations.Migration):
    """নামের বানান, প্যাকেজের ভুল বিবরণ ও "শুধু ফোনে বুকিং"। পেছনে ফেরালে (reverse) শুধু ঘরটি মোছে, লেখা আগের মতো হয় না।"""

    dependencies = [("catalog", "0001_initial")]

    operations = [
        migrations.AddField(
            model_name="service",
            name="call_only",
            field=models.BooleanField(
                default=False,
                help_text="বাসায় নমুনা নেওয়া না গেলে টিক দিন। সাইটে কেনার বোতামের বদলে কল করুন দেখাবে।",
                verbose_name="শুধু ফোনে বুকিং"),
        ),
        migrations.RunPython(forwards, migrations.RunPython.noop),
    ]
