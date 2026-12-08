import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { UserController } from './user.controller';
import { UserValidation } from './user.validation';
import { limiter } from '../../../shared/limiter';

const router = express.Router();

router.get(
  '/my-profile',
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
  UserController.getMyProfile,
);

router.patch(
  '/my-profile',
  limiter(10),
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
  validateRequest(UserValidation.updateUserZodSchema),
  UserController.updateMyProfile,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(UserValidation.updateUserZodSchema),
  UserController.updateUser,
);

router.get(
  '/:id',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
  ),
  UserController.getSingleUser,
);

router.delete(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  UserController.deleteUser,
);

router.get(
  '/',
  auth(
    ENUM_USER_ROLE.SUPER_ADMIN,
    ENUM_USER_ROLE.ADMIN,
    ENUM_USER_ROLE.ACCOUNT_ADMIN,
    ENUM_USER_ROLE.HR_ADMIN,
    ENUM_USER_ROLE.RENT_COLLECTOR,
  ),
  UserController.getAllUsers,
);

export const UserRoutes = router;
