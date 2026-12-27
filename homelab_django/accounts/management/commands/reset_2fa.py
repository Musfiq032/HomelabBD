"""ফোন ও ব্যাকআপ কোড দুটোই হারালে: python manage.py reset_2fa 01XXXXXXXXX"""
from django.core.management.base import BaseCommand, CommandError

from accounts.forms import normalize_phone
from accounts.models import User
from accounts.two_factor import reset


class Command(BaseCommand):
    help = "একজন স্টাফের 2FA মুছে দেয়, যাতে তিনি নতুন ফোনে আবার চালু করতে পারেন"

    def add_arguments(self, parser):
        parser.add_argument("phone")

    def handle(self, *args, **opts):
        user = User.objects.filter(phone=normalize_phone(opts["phone"])).first()
        if not user:
            raise CommandError("এই নম্বরে কোনো অ্যাকাউন্ট নেই।")
        reset(user)
        self.stdout.write(f"{user}: 2FA রিসেট হয়েছে। পরের বার লগইনে নতুন QR কোড দেখাবে।")
