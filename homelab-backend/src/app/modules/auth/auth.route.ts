import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { UserValidation } from '../user/user.validation';
import { AuthController } from './auth.controller';
import { AuthValidation } from './auth.validation';
import auth from '../../middlewares/auth';
import { ENUM_USER_ROLE } from '../../../enums/user';
import { limiter } from '../../../shared/limiter';

const router = express.Router();

// // Set up multer with memory storage
// const upload = multer({ storage: multer.memoryStorage() });

router.post(
  '/create-user',
  auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(UserValidation.createUserZodSchema),
  AuthController.createUser,
);

router.post(
  '/signup',
  limiter(5),
  validateRequest(UserValidation.signupUserZodSchema),
  AuthController.signup,
);

router.post(
  '/login',
  limiter(5),
  validateRequest(AuthValidation.loginZodSchema),
  AuthController.loginUser,
);

router.post('/logout', AuthController.logoutUser);

router.post(
  '/refresh-token',
  limiter(5),
  validateRequest(AuthValidation.refreshTokenZodSchema),
  AuthController.refreshToken,
);

router.post(
  '/change-password',
  limiter(5),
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
  validateRequest(AuthValidation.changePasswordZodSchema),
  AuthController.changePassword,
);

router.post(
  '/forgot-password',
  limiter(5),
  validateRequest(AuthValidation.forgotPasswordZodSchema),
  AuthController.forgotPassword,
);

router.post(
  '/reset-password/:id',
  limiter(5),
  auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(AuthValidation.resetPasswordZodSchema),
  AuthController.resetPassword,
);

export const AuthRoutes = router;
