from django.db import migrations, models


class Migration(migrations.Migration):
    """ইমেইল দিয়ে অ্যাকাউন্ট: ফোন খালি থাকতে পারে, লগইনের ইমেইল আলাদা ঘরে। আগের অ্যাকাউন্টে কিছু বদলায় না।"""

    dependencies = [("accounts", "0002_secure_login")]

    operations = [
        migrations.AlterField(
            model_name="user",
            name="phone",
            field=models.CharField(blank=True, max_length=20, null=True, unique=True, verbose_name="ফোন নম্বর"),
        ),
        migrations.AddField(
            model_name="user",
            name="login_email",
            field=models.EmailField(blank=True, max_length=190, null=True, unique=True, verbose_name="লগইনের ইমেইল"),
        ),
        migrations.RenameField(model_name="otp", old_name="phone", new_name="sent_to"),
        migrations.AlterField(
            model_name="otp",
            name="sent_to",
            field=models.CharField(db_index=True, max_length=190, verbose_name="ফোন বা ইমেইল"),
        ),
    ]
