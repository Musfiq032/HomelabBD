"""পুরনো রিপোর্ট ও প্রেসক্রিপশন মুছে ফেলা। cPanel > Cron Jobs-এ প্রতিদিন একবার চালান:

    cd ~/homelabbd/homelab_django && <virtualenv-এর python> manage.py cleanup_files

(পুরো নিয়ম docs/cpanel-deploy-bn.md-এ)

কতদিন রাখা হবে: .env-এ REPORT_RETENTION_DAYS (৩০) ও PRESCRIPTION_RETENTION_DAYS (৯০)।
"""
from django.conf import settings
from django.core.management.base import BaseCommand

from reports.services import cleanup_old_files


class Command(BaseCommand):
    help = "নির্দিষ্ট দিনের পুরনো রিপোর্ট ফাইল ও প্রেসক্রিপশন মুছে ফেলে"

    def add_arguments(self, parser):
        parser.add_argument("--dry-run", action="store_true", help="কিছু না মুছে শুধু সংখ্যা দেখায়")

    def handle(self, *args, **opts):
        counts = cleanup_old_files(dry_run=opts["dry_run"])
        verb = "মোছা হবে" if opts["dry_run"] else "মোছা হয়েছে"
        self.stdout.write(
            f"রিপোর্ট ফাইল ({settings.REPORT_RETENTION_DAYS} দিনের পুরনো): {counts['reports']}টি {verb}\n"
            f"প্রেসক্রিপশন ({settings.PRESCRIPTION_RETENTION_DAYS} দিনের পুরনো): {counts['prescriptions']}টি {verb}")
