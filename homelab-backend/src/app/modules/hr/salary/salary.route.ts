import express from 'express';
import { ENUM_USER_ROLE } from '../../../../enums/user';
import auth from '../../../middlewares/auth';
import { SalaryValidation } from './salary.validation';
import { SalaryController } from './salary.controller';
import validateRequest from '../../../middlewares/validateRequest';

const router = express.Router();

router.post(
  '/create-salary',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  validateRequest(SalaryValidation.createSalaryZodSchema),
  SalaryController.createSalary,
);

router.get(
  '/get-monthly-report-summary',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  SalaryController.getMonthlySalaryReportSummary,
);

router.get(
  '/get-monthly-report',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  SalaryController.getMonthlySalaryReport,
);

router.patch(
  '/due-payment/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  validateRequest(SalaryValidation.duePaymentSalaryZodSchema),
  SalaryController.duePaymentSalary,
);

router.get(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  SalaryController.getSingleSalary,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  SalaryController.deleteSalary,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  SalaryController.getAllSalaries,
);

export const SalaryRoutes = router;
