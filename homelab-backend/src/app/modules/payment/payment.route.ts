import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { PaymentController } from './payment.controller';
import { PaymentValidation } from './payment.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';

const router = express.Router();

router.get(
  '/get-total-payments',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.GENERAL_USER,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  PaymentController.getTotalPayments,
);

router.get(
  '/:id',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.GENERAL_USER,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  PaymentController.getSinglePayment,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(PaymentValidation.updatePaymentZodSchema),
  PaymentController.updatePayment,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  PaymentController.deletePayment,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.GENERAL_USER,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  PaymentController.getAllPayments,
);

export const PaymentRoutes = router;
