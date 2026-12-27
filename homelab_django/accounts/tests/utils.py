"""টেস্টের সাহায্যকারী।"""
import re
from unittest import mock

from django.test import Client
from django_otp import DEVICE_ID_SESSION_KEY
from django_otp.plugins.otp_totp.models import TOTPDevice


def pass_two_factor(client, user):
    device, _ = TOTPDevice.objects.get_or_create(user=user, name="phone", confirmed=True)
    session = client.session
    session[DEVICE_ID_SESSION_KEY] = device.persistent_id
    session.save()


class StaffClient(Client):
    """login() করলে স্টাফের 2FA-ও করা থাকে। 2FA-র নিজের টেস্ট accounts/tests/test_two_factor.py-তে।"""

    def _login(self, user, *args, **kwargs):
        super()._login(user, *args, **kwargs)
        if user.is_staff:
            pass_two_factor(self, user)


class SentCodes:
    """পাঠানো SMS থেকে OTP পড়ে (ডাটাবেসে শুধু হ্যাশ থাকে)।"""

    def setUp(self):
        super().setUp()
        patcher = mock.patch("accounts.otp.send_sms", return_value=True)
        self.sms = patcher.start()
        self.addCleanup(patcher.stop)

    def sent_code(self):
        return re.search(r"\b\d{6}\b", self.sms.call_args[0][1]).group()
