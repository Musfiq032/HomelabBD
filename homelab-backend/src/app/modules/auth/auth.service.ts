import { status as httpStatus } from 'http-status';
import { JwtPayload, Secret } from 'jsonwebtoken';
import config from '../../../config';
import ApiError from '../../../errors/ApiError';
import { jwtHelpers } from '../../../helpers/jwtHelpers';
import { IUser } from '../user/user.interface';
import { User } from '../user/user.model';
import {
  IChangePassword,
  ILoginUser,
  ILoginUserResponse,
  IRefreshTokenResponse,
  IResetPassword,
} from './auth.interface';

const createUser = async (payload: IUser): Promise<IUser> => {
  const result = (await User.create(payload)).toObject();
  return result;
};

const loginUser = async (payload: ILoginUser): Promise<ILoginUserResponse> => {
  const { phone, password } = payload;

  // const isUserExist = await User.isUserExist(email);
  const isUserExist = await User.isUserExist(phone);

  if (!isUserExist) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User does not exist');
  }

  if (isUserExist.status === 'deactive') {
    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      'User is not activated. Please contact admin',
    );
  }

  if (
    isUserExist.password &&
    !(await User.isPasswordMatched(password, isUserExist.password))
  ) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Password is incorrect');
  }

  //create access token & refresh token

  const {
    _id,
    name,
    role,
    email,
    phone: mobile,
    permission,
    status,
  } = isUserExist;
  const accessToken = jwtHelpers.createToken(
    { _id, name, role, email, phone: mobile, permission, status },
    config.jwt.secret as Secret,
    config.jwt.expires_in as string,
  );

  const refreshToken = jwtHelpers.createToken(
    { _id, name, role, phone: mobile, permission, status },
    config.jwt.refresh_secret as Secret,
    config.jwt.refresh_expires_in as string,
  );

  return {
    accessToken,
    refreshToken,
  };
};

const refreshToken = async (token: string): Promise<IRefreshTokenResponse> => {
  //verify token
  // invalid token - synchronous
  let verifiedToken = null;
  try {
    verifiedToken = jwtHelpers.verifyToken(
      token,
      config.jwt.refresh_secret as Secret,
    );
  } catch (err) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Invalid Refresh Token');
  }

  const { phone } = verifiedToken;

  // tumi delete hye gso  kintu tumar refresh token ase
  // checking deleted user's refresh token

  const isUserExist = await User.isUserExist(phone);
  if (!isUserExist) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User does not exist');
  }
  //generate new token

  const newAccessToken = jwtHelpers.createToken(
    {
      _id: isUserExist._id,
      name: isUserExist.name,
      phone: isUserExist.phone,
      email: isUserExist.email,
      role: isUserExist.role,
      permission: isUserExist.permission,
      status: isUserExist.status,
    },
    config.jwt.secret as Secret,
    config.jwt.expires_in as string,
  );
  return {
    accessToken: newAccessToken,
  };
};

const changePassword = async (
  user: JwtPayload | null,
  payload: IChangePassword,
) => {
  const { oldPassword, newPassword } = payload;

  //checking is user exist
  const isUserExist = await User.findOne({ _id: user?._id }).select(
    '+password status',
  );

  if (!isUserExist) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User does not exist');
  }

  if (isUserExist.status !== 'active') {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      'User is disabled. Please contact with Admin',
    );
  }

  // checking old password
  if (
    isUserExist.password &&
    !(await User.isPasswordMatched(oldPassword, isUserExist.password))
  ) {
    throw new ApiError(httpStatus.CONFLICT, 'Old Password is incorrect');
  }

  // data update
  isUserExist.password = newPassword;

  // updating using save()
  const resullt = isUserExist.save();
  return resullt;
};

const resetPassword = async (id: string, payload: IResetPassword) => {
  const { password, ...others } = payload;

  //checking is user exist
  const isUserExist = await User.findOne({ _id: id }).select('+password');

  if (!isUserExist) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User does not exist');
  }

  isUserExist.password = password;

  // updating using save()
  const resullt = isUserExist.save();
  return resullt;
};

export const AuthService = {
  createUser,
  loginUser,
  refreshToken,
  changePassword,
  resetPassword,
};
