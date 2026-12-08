import express from 'express';
import { ThanaController } from './thana.controller';
import { ENUM_USER_ROLE } from '../../../../enums/user';
import auth from '../../../middlewares/auth';
import validateRequest from '../../../middlewares/validateRequest';
import { ThanaValidation } from './thana.validation';

const router = express.Router();

router.post(
  '/create-thana',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(ThanaValidation.createThanaZodSchema),
  ThanaController.createThana,
);

router.get(
  '/name/:name',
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
  ThanaController.getSingleThanaByName,
);

router.get(
  '/:id',
  auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  ThanaController.getSingleThana,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(ThanaValidation.updateThanaZodSchema),
  ThanaController.updateThana,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  ThanaController.deleteThana,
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
  ThanaController.getAllThanas,
);

export const ThanaRoutes = router;
