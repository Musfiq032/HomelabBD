import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { HospitalBillController } from './hospitalBill.controller';
import { HospitalBillValidation } from './hospitalBill.validation';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';

const router = express.Router();

router.get(
  '/get-total-hospital-bill',
  auth(
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
  ),
  HospitalBillController.getTotalHospitalBill,
);

router.post(
  '/create-hospital-bill',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
  ),
  validateRequest(
    HospitalBillValidation.createHospitalBillZodSchema,
  ),
  HospitalBillController.createHospitalBill,
);

router.get(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
  ),
  HospitalBillController.getSingleHospitalBill,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(
    HospitalBillValidation.updateHospitalBillZodSchema,
  ),
  HospitalBillController.updateHospitalBill,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  HospitalBillController.deleteHospitalBill,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
  ),
  HospitalBillController.getAllHospitalsBill,
);

export const HospitalBillRoutes = router;
