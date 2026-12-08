import ApiError from '../../../errors/ApiError';
import { status as httpStatus } from 'http-status';
import { IOTP } from './otp.interface';
import { OTP } from './otp.model';
import sendSMS from '../../../helpers/sendSMS';
import { User } from '../user/user.model';

const sendOTPSignup = async (payload: IOTP): Promise<any> => {
  if (!payload.phone) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Phone number invalid');
  }

  // Check if the user already exists
  const user = await User.findOne({ phone: payload.phone });
  if (user) {
    throw new ApiError(httpStatus.CONFLICT, 'User already exist!');
  }

  // Check if the phone number already exists in the database
  const existingOTP = await OTP.find({ phone: payload.phone });
  if (existingOTP.length > 10) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Maximum OTP limit reached!');
  }

  await sendSMS(
    payload.phone,
    `Homelab BD verification code is ${payload.otp} . The code will expire in 2 minutes. Please do NOT share this OTP with others`,
  );

  const result = (await OTP.create(payload)).toObject();
  return result;
};

const sendOTPForgotPassword = async (payload: IOTP): Promise<any> => {
  if (!payload.phone) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Phone number invalid');
  }

  // Check if the user already exists
  const user = await User.findOne({ phone: payload.phone });
  if (!user) {
    throw new ApiError(httpStatus.CONFLICT, 'User not exist!');
  }

  // Check if the phone number already exists in the database
  const existingOTP = await OTP.find({ phone: payload.phone });
  if (existingOTP.length > 10) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Maximum OTP limit reached!');
  }

  await sendSMS(
    payload.phone,
    `Homelab BD verification code is ${payload.otp} . The code will expire in 2 minutes. Please do NOT share this OTP with others`,
  );

  const result = (await OTP.create(payload)).toObject();
  return result;
};

const sendOTP = async (payload: IOTP): Promise<any> => {
  if (!payload.phone) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Phone number invalid');
  }

  // Check if the phone number already exists in the database
  const existingOTP = await OTP.find({ phone: payload.phone });
  if (existingOTP.length > 10) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Maximum OTP limit reached!');
  }

  await sendSMS(
    payload.phone,
    `Homelab BD verification code is ${payload.otp}. The code will expire in 2 minutes. Please do NOT share this OTP with others`,
  );

  // try {
  //   // Construct the URL for the BulkSMSBD API
  //   const url = `http://bulksmsbd.net/api/smsapi`;
  //   const params = {
  //     api_key: config.bulkSmsBD.apikey,
  //     type: 'text',
  //     number: payload.phone,
  //     senderid: config.bulkSmsBD.senderid,
  //     message: `Your Homelab BD verification code is ${payload.otp}. The code will expire in 2 minutes. Please do NOT share this OTP with others`,
  //   };

  //   // Make the GET request to the API
  //   const response = await axios.get(url, { params });
  //   if (response.data) {
  //     if (response.data.error_message) {
  //       throw new ApiError(httpStatus.NOT_FOUND, response.data.message);
  //     }
  //   }
  // } catch (error) {
  //   throw new ApiError(httpStatus.NOT_FOUND, 'Error sending OTP!');
  // }

  const result = (await OTP.create(payload)).toObject();
  return result;
};

const verifyOTP = async (payload: IOTP): Promise<IOTP> => {
  // Find the OTP record in the database
  const result = await OTP.findOne({
    phone: payload.phone,
    otp: payload.otp,
  });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Invalid OTP');
  }

  // Check if the OTP has expired
  const currentTime = new Date();
  if (currentTime > result.otpExpires) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'OTP has expired');
  }

  result.isVerified = true;
  await result.save();

  return result;
};

export const OTPService = {
  sendOTPSignup,
  sendOTPForgotPassword,
  sendOTP,
  verifyOTP,
};
