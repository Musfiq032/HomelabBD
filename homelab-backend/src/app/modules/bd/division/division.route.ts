import express from 'express';
import { DivisionController } from './division.controller';
import { ENUM_USER_ROLE } from '../../../../enums/user';
import auth from '../../../middlewares/auth';
import validateRequest from '../../../middlewares/validateRequest';
import { DivisionValidation } from './division.validation';

const router = express.Router();

router.post(
  '/create-division',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(DivisionValidation.createDivisionZodSchema),
  DivisionController.createDivision,
);

router.get(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  DivisionController.getSingleDivision,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(DivisionValidation.updateDivisionZodSchema),
  DivisionController.updateDivision,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  DivisionController.deleteDivision,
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
  DivisionController.getAllDivisions,
);

export const DivisionRoutes = router;
