import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { RefundController } from './refund.controller';
import { RefundValidation } from './refund.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';

const router = express.Router();

router.get(
  '/get-total-refunds',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.GENERAL_USER,
    ENUM_USER_ROLE.RENT_COLLECTOR,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  RefundController.getTotalRefunds,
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
  RefundController.getSingleRefund,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(RefundValidation.updateRefundZodSchema),
  RefundController.updateRefund,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  RefundController.deleteRefund,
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
  RefundController.getAllRefunds,
);

export const RefundRoutes = router;
