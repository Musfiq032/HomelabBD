import shutil
import tempfile
from datetime import timedelta
from io import StringIO

from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import override_settings
from django.urls import reverse
from django.utils import timezone

from catalog.models import LabPrice, Service
from orders.models import Order, OrderItem, OrderStatus, Prescription
from reports.models import Report
from reports.services import awaiting_reports, dispatch_report, ready_undispatched, upload_report
from staff.tests.test_staff import StaffBase

PDF = b"%PDF-1.4 test report"


def pdf(name="r.pdf"):
    return SimpleUploadedFile(name, PDF, content_type="application/pdf")


class ReportBase(StaffBase):
    def setUp(self):
        self.private = tempfile.mkdtemp()
        self.override = override_settings(PRIVATE_MEDIA_ROOT=self.private)
        self.override.enable()

    def tearDown(self):
        self.override.disable()
        shutil.rmtree(self.private, ignore_errors=True)

    def collected_order(self):
        o = self.make_order()
        self.esr = Service.objects.create(code=2, name="ESR")
        LabPrice.objects.create(service=self.esr, lab=self.lab, price=200, b2b_price=100)
        OrderItem.objects.create(order=o, service=self.esr, price=200, b2b_price=100)
        o.status = OrderStatus.COLLECTED
        o.customer = self.customer
        o.save()
        return o


class ReportWorkflowTests(ReportBase):
    def test_partial_then_full_upload_and_dispatch(self):
        o = self.collected_order()
        self.assertIn(o, awaiting_reports())
        upload_report(o, self.staff, pdf(), [self.cbc])
        o.refresh_from_db()
        self.assertEqual(o.status, OrderStatus.PROCESSING)
        self.assertIn(o, awaiting_reports())  # ESR বাকি
        self.assertIn(o, ready_undispatched())
        upload_report(o, self.staff, pdf("esr.pdf"), [self.esr])
        self.assertNotIn(o, awaiting_reports())
        with self.captureOnCommitCallbacks(execute=True) as cbs:
            dispatch_report(o, self.staff, "sms", sms=True)
        self.assertEqual(len(cbs), 1)
        o.refresh_from_db()
        self.assertEqual((o.status, o.report_dispatch_status), (OrderStatus.REPORT_DELIVERED, "dispatched"))
        self.assertNotIn(o, ready_undispatched())

    def test_file_is_private(self):
        o = self.collected_order()
        r = upload_report(o, self.staff, pdf(), [self.cbc])
        self.assertTrue(r.file.path.startswith(self.private))
        with self.assertRaises(ValueError):
            r.file.url  # পাবলিক লিংক নেই


class ReportAccessTests(ReportBase):
    def setUp(self):
        super().setUp()
        self.order = self.collected_order()
        self.report = upload_report(self.order, self.staff, pdf(), [self.cbc])
        self.url = reverse("reports:file", args=[self.report.pk])

    def test_anonymous_cannot_download(self):
        self.assertEqual(self.client.get(self.url).status_code, 404)

    def test_other_customer_cannot_download(self):
        from accounts.models import User
        User.objects.create_user("01700000009", self.password, name="Other")
        self.client.login(username="01700000009", password=self.password)
        self.assertEqual(self.client.get(self.url).status_code, 404)

    def test_owner_staff_and_tracker_can_download(self):
        self.client.login(username=self.customer.phone, password=self.password)
        resp = self.client.get(self.url)
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(b"".join(resp.streaming_content), PDF)
        self.assertIn("no-store", resp["Cache-Control"])
        page = self.client.get(reverse("orders:order_detail", args=[self.order.order_id]))
        self.assertContains(page, self.url)
        self.client.logout()
        self.client.login(username=self.staff.phone, password=self.password)
        self.assertEqual(self.client.get(self.url).status_code, 200)
        self.client.logout()
        # লগইন ছাড়া: অর্ডার আইডি + মোবাইল দিয়ে ট্র্যাক
        self.client.post(reverse("orders:track"), {"order_id": self.order.order_id,
                                                    "contact_no": self.order.contact_no})
        self.assertEqual(self.client.get(self.url).status_code, 200)

    def test_track_link_prefills_order_id(self):
        resp = self.client.get(reverse("orders:track") + f"?order_id={self.order.order_id}")
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, f'value="{self.order.order_id}"')
        self.assertNotContains(resp, "errorlist")

    def test_prescription_file_staff_only(self):
        p = Prescription.objects.create(name="X", contact_no="01711111111",
                                        image=SimpleUploadedFile("p.jpg", b"img", content_type="image/jpeg"))
        url = reverse("reports:prescription_file", args=[p.pk])
        self.client.login(username=self.customer.phone, password=self.password)
        self.assertNotEqual(self.client.get(url).status_code, 200)
        self.client.login(username=self.staff.phone, password=self.password)
        self.assertEqual(self.client.get(url).status_code, 200)
        self.assertContains(self.client.get(reverse("staff:prescriptions")), url)


class StaffReportViewTests(ReportBase):
    def setUp(self):
        super().setUp()
        self.client.login(username=self.staff.phone, password=self.password)
        self.order = self.collected_order()
        self.detail = reverse("staff:order_detail", args=[self.order.order_id])

    def test_upload_dispatch_and_delete_via_panel(self):
        resp = self.client.post(self.detail, {"action": "report", "report-file": pdf(),
                                              "report-services": [self.cbc.pk, self.esr.pk]})
        self.assertRedirects(resp, self.detail)
        self.assertEqual(self.order.items.filter(report_status="ready").count(), 2)
        self.assertContains(self.client.get(reverse("staff:reports") + "?tab=ready"), self.order.order_id)
        self.client.post(self.detail, {"action": "dispatch", "dispatch-method": "courier",
                                       "dispatch-note": "Pathao 123"})
        self.order.refresh_from_db()
        self.assertEqual(self.order.report_dispatch_status, "dispatched")
        self.assertContains(self.client.get(reverse("staff:reports") + "?tab=dispatched"), "Pathao 123")
        r = self.order.reports.get()
        path = r.file.path
        with self.captureOnCommitCallbacks(execute=True):
            self.client.post(self.detail, {"action": "report_delete", "report": r.pk})
        self.assertFalse(self.order.reports.exists())
        self.assertEqual(self.order.items.filter(report_status="ready").count(), 0)
        import os
        self.assertFalse(os.path.exists(path))

    def test_rejects_wrong_type_and_needs_services(self):
        bad = SimpleUploadedFile("x.exe", b"MZ", content_type="application/octet-stream")
        resp = self.client.post(self.detail, {"action": "report", "report-file": bad})
        self.assertEqual(resp.status_code, 200)
        self.assertFalse(Report.objects.exists())

    def test_sms_dispatch_needs_file(self):
        resp = self.client.post(self.detail, {"action": "dispatch", "dispatch-method": "sms", "dispatch-sms": "on"})
        self.assertContains(resp, "আগে রিপোর্ট ফাইল আপলোড করুন")

    def test_reports_page_and_dashboard(self):
        self.assertContains(self.client.get(reverse("staff:reports")), self.order.order_id)
        self.assertContains(self.client.get(reverse("staff:dashboard")), "রিপোর্ট পাঠানো বাকি")


class CleanupTests(ReportBase):
    def test_cleanup_removes_old_files_keeps_record(self):
        o = self.collected_order()
        old = upload_report(o, self.staff, pdf(), [self.cbc])
        new = upload_report(o, self.staff, pdf("n.pdf"), [self.esr])
        Report.objects.filter(pk=old.pk).update(created_at=timezone.now() - timedelta(days=31))
        p_old = Prescription.objects.create(name="X", contact_no="01711111111",
                                            image=SimpleUploadedFile("p.jpg", b"img"))
        Prescription.objects.filter(pk=p_old.pk).update(created_at=timezone.now() - timedelta(days=91))
        Prescription.objects.create(name="Y", contact_no="01711111111", image=SimpleUploadedFile("q.jpg", b"i"))
        old_path = old.file.path
        out = StringIO()
        call_command("cleanup_files", "--dry-run", stdout=out)
        self.assertIn("1টি", out.getvalue())
        self.assertTrue(Report.objects.get(pk=old.pk).available)
        call_command("cleanup_files", stdout=StringIO())
        old.refresh_from_db()
        new.refresh_from_db()
        self.assertFalse(old.available)
        self.assertIsNotNone(old.file_removed_at)
        self.assertTrue(new.available)
        import os
        self.assertFalse(os.path.exists(old_path))
        self.assertEqual(list(Prescription.objects.values_list("name", flat=True)), ["Y"])
        # মুছে যাওয়া ফাইল আর ডাউনলোড হয় না
        self.client.login(username=self.staff.phone, password=self.password)
        self.assertEqual(self.client.get(reverse("reports:file", args=[old.pk])).status_code, 404)
