from django.db import migrations

from catalog.service_texts import update_descriptions


def forwards(apps, schema_editor):
    update_descriptions(apps.get_model("catalog", "Service"))


class Migration(migrations.Migration):
    """জনপ্রিয় ৩০টি টেস্টের বিবরণ বাংলায়। প্যানেল থেকে বদলানো বিবরণে হাত দেয় না। পেছনে ফেরালে লেখা আগের মতো হয় না।"""

    dependencies = [("catalog", "0002_call_only_and_clean_names")]

    operations = [migrations.RunPython(forwards, migrations.RunPython.noop)]
