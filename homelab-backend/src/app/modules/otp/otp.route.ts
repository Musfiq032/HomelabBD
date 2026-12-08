import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { OTPController } from './otp.controller';
import { OTPValidation } from './otp.validation';
import { limiter } from '../../../shared/limiter';

const router = express.Router();

router.post(
  '/send-otp-signup',
  limiter(5),
  validateRequest(OTPValidation.sendOtpZodSchema),
  OTPController.sendOTPSignup,
);

router.post(
  '/send-otp-forgot-password',
  limiter(5),
  validateRequest(OTPValidation.sendOtpZodSchema),
  OTPController.sendOTPForgotPassword,
);

router.post(
  '/send-otp',
  limiter(5),
  validateRequest(OTPValidation.sendOtpZodSchema),
  OTPController.sendOTP,
);

router.post(
  '/verify-otp',
  limiter(5),
  validateRequest(OTPValidation.verifyOtpZodSchema),
  OTPController.verifyOTP,
);

export const OTPRoutes = router;
