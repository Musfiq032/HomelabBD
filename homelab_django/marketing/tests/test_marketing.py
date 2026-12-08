from django.test import override_settings
from django.urls import reverse

from accounts.models import User
from marketing.models import SMSDraft, SMSLog
from marketing.services import CHUNK, estimate, parse_numbers, send_campaign
from staff.tests.test_staff import StaffBase


class ParseTests(StaffBase):
    def test_parse_and_estimate(self):
        valid, invalid, dups = parse_numbers("01711111111, +8801811111111\n01711-111111 12345 01211111111")
        self.assertEqual(valid, ["01711111111", "01811111111"])
        self.assertEqual(invalid, ["12345", "01211111111"])
        self.assertEqual(dups, ["01711111111"])
        self.assertEqual(estimate(valid, "a" * 161)["total"], 4)
        self.assertEqual(estimate(valid, "অ" * 70)["parts"], 1)

    def test_campaign_chunks_and_logs(self):
        numbers = [f"017{i:08d}" for i in range(CHUNK + 5)]
        ok, failed = send_campaign(numbers, "Homelab BD offer", self.staff)
        self.assertEqual((ok, failed), (CHUNK + 5, 0))
        self.assertEqual(SMSLog.objects.count(), 2)


@override_settings(SMS_ENABLED=False)
class SMSViewTests(StaffBase):
    def setUp(self):
        self.client.login(username=self.staff.phone, password=self.password)

    def test_preview_then_send(self):
        url = reverse("marketing:sms")
        resp = self.client.post(url, {"numbers": "01711111111 01811111111 999", "message": "ছাড় চলছে - Homelab BD"})
        self.assertContains(resp, "হ্যাঁ, 2টি নম্বরে পাঠান")
        self.assertFalse(SMSLog.objects.exists())
        resp = self.client.post(url, {"numbers": "01711111111,01811111111", "message": "ছাড় চলছে - Homelab BD",
                                      "confirm": "1"})
        self.assertRedirects(resp, reverse("marketing:history"))
        log = SMSLog.objects.get()
        self.assertEqual((log.total_numbers, log.created_by), (2, self.staff))

    def test_fill_from_accounts_and_drafts(self):
        resp = self.client.get(reverse("marketing:sms") + "?source=accounts")
        self.assertContains(resp, self.customer.phone)
        self.assertNotContains(resp, self.provider.phone)
        self.client.post(reverse("marketing:drafts"), {"title": "ঈদ", "message": "ঈদ মোবারক"})
        self.assertTrue(SMSDraft.objects.filter(title="ঈদ").exists())

    def test_only_admins(self):
        acc = User.objects.create_user("01700000005", self.password, name="Acc", is_staff=True,
                                       role=User.Role.ACCOUNT_ADMIN)
        self.client.login(username=acc.phone, password=self.password)
        self.assertEqual(self.client.get(reverse("marketing:sms")).status_code, 403)
