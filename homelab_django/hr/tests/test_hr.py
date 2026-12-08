from django.urls import reverse
from django.utils import timezone

from accounts.models import User
from finance.reports import income_statement, salary_sheet
from hr.models import Bonus, BonusType, Department, Designation, Employee, Salary
from hr.services import bonus_amount, change_salary, create_salary, give_bonus, pay_salary_due, unpaid_employees
from orders.workflow import WorkflowError
from staff.tests.test_staff import StaffBase


class HRBase(StaffBase):
    @classmethod
    def setUpTestData(cls):
        super().setUpTestData()
        dept = Department.objects.create(name="অপারেশন")
        des = Designation.objects.create(name="ফ্লেবোটোমিস্ট")
        cls.emp = Employee.objects.create(employee_id="E1", name="সাকিব", contact_no="01811111111", department=dept,
                                          designation=des, base_salary=10000, salary=12000)
        cls.emp2 = Employee.objects.create(employee_id="E2", name="রিনা", contact_no="01811111112", department=dept,
                                           designation=des, base_salary=8000, salary=8000)
        cls.hr_user = User.objects.create_user("01700000006", cls.password, name="HR", is_staff=True,
                                               role=User.Role.HR_ADMIN)


class SalaryTests(HRBase):
    def test_create_partial_then_due(self):
        s = create_salary(self.emp, self.staff, 12, 2026, deduction=500, paid=10000)
        self.assertEqual((s.net_salary, s.paid, s.due), (11500, 10000, 1500))
        self.assertNotIn(self.emp, unpaid_employees(12, 2026))
        self.assertIn(self.emp2, unpaid_employees(12, 2026))
        with self.assertRaises(WorkflowError):
            create_salary(self.emp, self.staff, 12, 2026)
        with self.assertRaises(WorkflowError):
            pay_salary_due(s, self.staff, 2000)
        pay_salary_due(s, self.staff, 1500)
        s.refresh_from_db()
        self.assertEqual((s.paid, s.due), (11500, 0))

    def test_change_salary_keeps_history(self):
        change_salary(self.emp, self.staff, 13000, "বার্ষিক")
        change_salary(self.emp, self.staff, 12500)
        self.assertEqual(self.emp.salary, 12500)
        self.assertEqual(list(self.emp.salary_changes.order_by("pk").values_list("kind", flat=True)),
                         ["increment", "decrement"])

    def test_salary_flows_into_reports(self):
        today = timezone.localdate()
        create_salary(self.emp, self.staff, today.month, today.year, paid=12000)
        self.assertEqual(income_statement(today, today)["salaries"], 12000)
        self.assertEqual(len(salary_sheet(today, today).rows), 1)

    def test_bonus(self):
        eid = BonusType.objects.create(name="ঈদ ২০২৭", kind=BonusType.Kind.PERCENTAGE, amount=50)
        self.assertEqual(bonus_amount(eid, self.emp), 5000)
        give_bonus(self.emp, eid, self.staff, 5000)
        with self.assertRaises(WorkflowError):
            give_bonus(self.emp, eid, self.staff, 5000)
        self.assertTrue(Bonus.objects.get().is_paid)


class HRViewTests(HRBase):
    def setUp(self):
        self.client.login(username=self.hr_user.phone, password=self.password)

    def test_salary_page_flow(self):
        url = reverse("hr:salaries") + "?month=11&year=2026"
        self.assertContains(self.client.get(url), "সাকিব")
        self.client.post(url, {"employee": self.emp.pk, "deduction": "0", "amount": "11000", "method": "bkash"})
        s = Salary.objects.get(employee=self.emp, month=11, year=2026)
        self.assertEqual(s.due, 1000)
        self.assertContains(self.client.get(reverse("hr:salaries") + "?tab=due"), "সাকিব")
        self.client.post(reverse("hr:salaries") + "?tab=due", {"action": "due", "salary": s.pk, "amount": "1000",
                                                              "method": "cash"})
        s.refresh_from_db()
        self.assertEqual(s.due, 0)

    def test_employee_pages_and_bonus(self):
        self.assertContains(self.client.get(reverse("hr:employees")), "রিনা")
        detail = reverse("hr:employee_detail", args=[self.emp.pk])
        self.client.post(detail, {"new_salary": "15000", "reason": "পদোন্নতি"})
        self.emp.refresh_from_db()
        self.assertEqual(self.emp.salary, 15000)
        self.assertContains(self.client.get(detail), "পদোন্নতি")
        bt = BonusType.objects.create(name="বৈশাখী", kind=BonusType.Kind.FIXED, amount=1000)
        url = reverse("hr:bonuses") + f"?bonus={bt.pk}"
        self.assertContains(self.client.get(url), 'value="1000"')
        self.client.post(url, {"employee": self.emp2.pk, "amount": "1000", "method": "cash"})
        self.assertTrue(Bonus.objects.filter(employee=self.emp2).exists())

    def test_hr_reports_and_access(self):
        create_salary(self.emp, self.staff, 12, 2026, paid=1000)
        for slug in ("salary-sheet", "salary-summary", "salary-payments", "bonuses"):
            r = self.client.get(reverse("finance:report", args=[slug]) + "?start=2026-12-01&end=2026-12-31")
            self.assertEqual(r.status_code, 200, slug)
        self.assertContains(self.client.get(reverse("finance:report", args=["salary-sheet"])
                                            + "?start=2026-12-01&end=2026-12-31"), "সাকিব")
        self.client.logout()
        self.client.login(username=self.provider.phone, password=self.password)
        self.assertNotEqual(self.client.get(reverse("hr:salaries")).status_code, 200)


