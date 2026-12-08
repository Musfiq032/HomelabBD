import { OTP } from './../otp/otp.model';
import { Request, Response } from 'express';
import status from 'http-status';
import config from '../../../config';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { IUser } from '../user/user.interface';
import { ILoginUserResponse, IRefreshTokenResponse } from './auth.interface';
import { AuthService } from './auth.service';
import { User } from '../user/user.model';

const signup = catchAsync(async (req: Request, res: Response) => {
  const targetedData = await User.findOne({ phone: req.body?.phone }).select(
    'phone',
  );

  if (targetedData) {
    throw new Error('User already exist');
  }

  if (req.body.referredBy) {
    const referredBy = await User.findOne({
      phone: req.body?.referredBy,
    }).select('phone');
    if (!referredBy) {
      throw new Error('Referred by user does not exist!');
    }
  }

  const { area, permission, ...payload } = req.body;

  // check otp verification
  const otp = await OTP.findOne({
    phone: payload.phone,
    otp: payload.otp,
    isVerified: true,
  });

  if (!otp) {
    throw new Error(
      'OTP verification invalid or expired. Please try again later',
    );
  }

  payload.role = 'patient';
  payload.status = 'active';

  const result = await AuthService.createUser(payload);

  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { password, ...userData } = result;
  sendResponse<Partial<IUser>>(res, {
    statusCode: status.OK,
    success: true,
    message: 'User created successfully!',
    data: userData,
  });
});

const createUser = catchAsync(async (req: Request, res: Response) => {
  const targetedData = await User.findOne({ phone: req.body?.phone }).select(
    'phone',
  );

  if (targetedData) {
    throw new Error('User already exist');
  }

  if (req.body.role) {
    if (
      (['admin', 'super_admin'].includes(req.body.role) &&
        req.user?.role !== 'super_admin') ||
      (req.body.role !== 'patient' &&
        !['super_admin', 'admin'].includes(req.user?.role))
    ) {
      throw new Error(`You are not authorized to create ${req.body.role}`);
    }
  }

  const payload = req.body;
  payload.createdBy = req.user?._id;

  // make the permission array if available or empty array
  if (!req.body?.permission) {
    payload.permission = [];
  }

  // make the area array if available or empty array
  if (!req.body?.area) {
    payload.area = [];
  }

  const result = await AuthService.createUser(payload);

  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  const { password, ...userData } = result;
  sendResponse<Partial<IUser>>(res, {
    statusCode: status.OK,
    success: true,
    message: 'User created successfully!',
    data: userData,
  });
});

const loginUser = catchAsync(async (req: Request, res: Response) => {
  const { ...loginData } = req.body;
  const result = await AuthService.loginUser(loginData);
  const { refreshToken, ...others } = result;

  // set refresh token into cookie
  const cookieOptions = {
    secure: config.env === 'production',
    httpOnly: true,
  };

  const { accessToken } = others;

  res.cookie('refreshToken', refreshToken, cookieOptions);
  res.cookie('accessToken', accessToken, cookieOptions);

  sendResponse<ILoginUserResponse>(res, {
    statusCode: status.OK,
    success: true,
    message: 'User logged in successfully!',
    data: others,
  });
});

const logoutUser = catchAsync(async (req: Request, res: Response) => {
  // Clear cookies on the client side
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Logout successful!',
  });
});

const refreshToken = catchAsync(async (req: Request, res: Response) => {
  const { refreshToken } = req.cookies;

  const result = await AuthService.refreshToken(refreshToken);

  // set refresh token into cookie
  const cookieOptions = {
    secure: config.env === 'production',
    httpOnly: true,
  };

  res.cookie('refreshToken', refreshToken, cookieOptions);

  sendResponse<IRefreshTokenResponse>(res, {
    statusCode: status.OK,
    success: true,
    message: 'User logged in successfully!',
    data: result,
  });
});

const changePassword = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const { ...passwordData } = req.body;

  await AuthService.changePassword(user, passwordData);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Password changed successfully!',
  });
});

const resetPassword = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { ...passwordData } = req.body;

  await AuthService.resetPassword(id, passwordData);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Password changed successfully!',
  });
});

const forgotPassword = catchAsync(async (req: Request, res: Response) => {
  const targetedData = await User.findOne({ phone: req.body?.phone }).select(
    'phone _id',
  );

  if (!targetedData) {
    throw new Error('User does not exist!');
  }

  const payload = req.body;

  // check otp verification
  const otp = await OTP.findOne({
    phone: payload.phone,
    otp: payload.otp,
    isVerified: true,
  });

  if (!otp) {
    throw new Error(
      'OTP verification invalid or expired. Please try again later',
    );
  }

  const id = targetedData?._id as unknown as string;

  await AuthService.resetPassword(id, payload);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Password changed successfully!',
  });
});

export const AuthController = {
  signup,
  createUser,
  loginUser,
  logoutUser,
  refreshToken,
  changePassword,
  resetPassword,
  forgotPassword,
};
