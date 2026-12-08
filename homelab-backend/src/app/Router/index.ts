import express from 'express';
import { AuthRoutes } from '../modules/auth/auth.route';
import { UserRoutes } from '../modules/user/user.route';
import { PermissionRoutes } from '../modules/permission/permission.route';
import { OTPRoutes } from '../modules/otp/otp.route';
import { ServiceGroupRoutes } from '../modules/serviceGroup/serviceGroup.route';
import { ServiceDivisionRoutes } from '../modules/serviceDivision/serviceDivision.route';
import { ExpenseRoutes } from '../modules/expense/expense.route';
import { SMSRoutes } from '../modules/marketing/sms/sms.route';
import { SMSDraftRoutes } from '../modules/marketing/sms-draft/sms-draft.route';
import { DepartmentRoutes } from '../modules/hr/department/department.route';
import { DesignationRoutes } from '../modules/hr/designation/designation.route';
import { EmployeeRoutes } from '../modules/hr/employee/employee.route';
import { SalaryRoutes } from '../modules/hr/salary/salary.route';
import { SalaryPaymentRoutes } from '../modules/hr/salary-payment/salaryPayment.route';
import { SalaryIncrementRoutes } from '../modules/hr/salary-increment/salaryIncrement.route';
import { SalaryDecrementRoutes } from '../modules/hr/salary-decrement/salaryDecrement.route';
import { BonusListRoutes } from '../modules/hr/bonus-list/bonusList.route';
import { BonusRoutes } from '../modules/hr/bonus/bonus.route';
import { HospitalRoutes } from '../modules/hospital/hospital.route';
import { ServiceRoutes } from '../modules/service/service.route';
import { PaymentRoutes } from '../modules/payment/payment.route';
import { RefundRoutes } from '../modules/refund/refund.route';
import { OrderItemRoutes } from '../modules/orderItem/orderItem.route';
import { OrderRoutes } from '../modules/order/order.route';
import { DivisionRoutes } from '../modules/bd/division/division.route';
import { DistrictRoutes } from '../modules/bd/district/district.route';
import { ThanaRoutes } from '../modules/bd/thana/thana.route';
import { ExpenseCategoryRoutes } from '../modules/expense-category/expenseCategory.route';
import { PackageRoutes } from '../modules/package/package.route';
import { BannerRoutes } from '../modules/banner/banner.route';
import { CouponRoutes } from '../modules/coupon/coupon.route';
import { AssignedProviderRoutes } from '../modules/assignedProvider/assignedProvider.route';
import { NotificationRoutes } from '../modules/notification/notification.route';
import { CommissionReceivedRoutes } from '../modules/commission-received/commissionReceived.route';
import { AccountsRoutes } from '../modules/accounts/accounts.route';
import { ReportRoutes } from '../modules/report/report.route';
import { PrescriptionRoutes } from '../modules/prescription/prescription.route';
import { RatingRoutes } from '../modules/rating/rating.route';
import { HospitalBillRoutes } from '../modules/hospital-bill/hospitalBill.route';
import { ReportDispatchRoutes } from '../modules/report-dispatch/reportDispatch.route';

const router = express.Router();

const moduleRoutes = [
  { path: '/permissions', route: PermissionRoutes },
  { path: '/otp', route: OTPRoutes },
  { path: '/auth', route: AuthRoutes },
  { path: '/users', route: UserRoutes },
  { path: '/bd/divisions', route: DivisionRoutes },
  { path: '/bd/districts', route: DistrictRoutes },
  { path: '/bd/thanas', route: ThanaRoutes },
  { path: '/banners', route: BannerRoutes },
  { path: '/expenses', route: ExpenseRoutes },
  { path: '/expense-categories', route: ExpenseCategoryRoutes },
  { path: '/hospitals', route: HospitalRoutes },
  { path: '/service-groups', route: ServiceGroupRoutes },
  { path: '/service-divisions', route: ServiceDivisionRoutes },
  { path: '/services', route: ServiceRoutes },
  { path: '/packages', route: PackageRoutes },
  { path: '/prescriptions', route: PrescriptionRoutes },

  // HR ROUTE
  { path: '/departments', route: DepartmentRoutes },
  { path: '/designations', route: DesignationRoutes },
  { path: '/employees', route: EmployeeRoutes },
  { path: '/salaries', route: SalaryRoutes },
  { path: '/salary-payments', route: SalaryPaymentRoutes },
  { path: '/salary-increments', route: SalaryIncrementRoutes },
  { path: '/salary-decrements', route: SalaryDecrementRoutes },
  { path: '/bonus-lists', route: BonusListRoutes },
  { path: '/bonuses', route: BonusRoutes },

  // SMS ROUTE
  { path: '/smses', route: SMSRoutes },
  { path: '/sms-drafts', route: SMSDraftRoutes },

  // Order ROUTE
  { path: '/orders', route: OrderRoutes },
  { path: '/order-items', route: OrderItemRoutes },
  { path: '/payments', route: PaymentRoutes },
  { path: '/refunds', route: RefundRoutes },
  { path: '/coupons', route: CouponRoutes },
  { path: '/assigned-providers', route: AssignedProviderRoutes },

  // Notification ROUTE;
  { path: '/notifications', route: NotificationRoutes },

  // Profit/Los ROUTE;
  { path: '/commissions-received', route: CommissionReceivedRoutes },
  { path: '/hospital-bills', route: HospitalBillRoutes },

  // Financial Reports and printing related ROUTE;
  { path: '/accounts', route: AccountsRoutes },

  // Diagnostic Reports  ROUTE;
  { path: '/reports', route: ReportRoutes },
  { path: '/report-dispatches', route: ReportDispatchRoutes },

  // Rating Routes  ROUTE;
  { path: '/ratings', route: RatingRoutes },
];

moduleRoutes.forEach(route => router.use(route.path, route.route));

export default router;
