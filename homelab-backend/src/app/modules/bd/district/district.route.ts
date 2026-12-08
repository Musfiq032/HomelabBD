import express from 'express';
import { DistrictController } from './district.controller';
import { ENUM_USER_ROLE } from '../../../../enums/user';
import auth from '../../../middlewares/auth';
import validateRequest from '../../../middlewares/validateRequest';
import { DistrictValidation } from './district.validation';

const router = express.Router();

router.post(
  '/create-district',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(DistrictValidation.createDistrictZodSchema),
  DistrictController.createDistrict,
);

router.get(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  DistrictController.getSingleDistrict,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(DistrictValidation.updateDistrictZodSchema),
  DistrictController.updateDistrict,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  DistrictController.deleteDistrict,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.GENERAL_USER,
    ENUM_USER_ROLE.PATIENT,
    ENUM_USER_ROLE.PROVIDER,
    ENUM_USER_ROLE.HOSPITAL,
    ENUM_USER_ROLE.REPORT_PROCESSOR,
    ENUM_USER_ROLE.RENT_COLLECTOR,
  ),
  DistrictController.getAllDistricts,
);

export const DistrictRoutes = router;
