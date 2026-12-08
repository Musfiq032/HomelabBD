import { Request, Response } from 'express';
import status from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { OTPService } from './otp.service';
import { IOTP } from './otp.interface';

// Function to generate a 6-digit OTP
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

const sendOTPSignup = catchAsync(async (req: Request, res: Response) => {
  const { isVerified, ...payload } = req.body;
  // Generate OTP
  payload.otp = generateOTP();
  payload.otpExpires = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes expiration

  const result = await OTPService.sendOTPSignup(payload);
  delete result.otp;
  sendResponse<any>(res, {
    statusCode: status.OK,
    success: true,
    message: 'OTP send successfully!',
    data: result,
  });
});

const sendOTPForgotPassword = catchAsync(
  async (req: Request, res: Response) => {
    const { isVerified, ...payload } = req.body;
    // Generate OTP
    payload.otp = generateOTP();
    payload.otpExpires = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes expiration

    const result = await OTPService.sendOTPForgotPassword(payload);
    delete result.otp;
    sendResponse<any>(res, {
      statusCode: status.OK,
      success: true,
      message: 'OTP send successfully!',
      data: result,
    });
  },
);

const sendOTP = catchAsync(async (req: Request, res: Response) => {
  const { isVerified, ...payload } = req.body;
  // Generate OTP
  payload.otp = generateOTP();
  payload.otpExpires = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes expiration

  const result = await OTPService.sendOTP(payload);
  delete result.otp;
  sendResponse<any>(res, {
    statusCode: status.OK,
    success: true,
    message: 'OTP send successfully!',
    data: result,
  });
});

const verifyOTP = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  const result = await OTPService.verifyOTP(payload);
  sendResponse<IOTP>(res, {
    statusCode: status.OK,
    success: true,
    message: 'OTP varified successfully!',
    data: result,
  });
});

export const OTPController = {
  sendOTPSignup,
  sendOTPForgotPassword,
  sendOTP,
  verifyOTP,
};
