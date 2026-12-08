import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { CommissionReceivedController } from './commissionReceived.controller';
import { CommissionReceivedValidation } from './commissionReceived.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';

const router = express.Router();

router.get(
  '/get-total-commission-received',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
  ),
  CommissionReceivedController.getTotalCommissionReceived,
);

router.post(
  '/create-commission-received',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
  ),
  validateRequest(
    CommissionReceivedValidation.createCommissionReceivedZodSchema,
  ),
  CommissionReceivedController.createCommissionReceived,
);

router.get(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
  ),
  CommissionReceivedController.getSingleCommissionReceived,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(
    CommissionReceivedValidation.updateCommissionReceivedZodSchema,
  ),
  CommissionReceivedController.updateCommissionReceived,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  CommissionReceivedController.deleteCommissionReceived,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
  ),
  CommissionReceivedController.getAllCommissionsReceived,
);

export const CommissionReceivedRoutes = router;
