import express from 'express';
import auth from '../../../middlewares/auth';
import { ENUM_USER_ROLE } from '../../../../enums/user';
import { SalaryPaymentController } from './salaryPayment.controller';

const router = express.Router();

router.get(
  '/get-total-payments',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  SalaryPaymentController.getTotalSalaryPayments,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  SalaryPaymentController.getAllSalaryPayments,
);

export const SalaryPaymentRoutes = router;
