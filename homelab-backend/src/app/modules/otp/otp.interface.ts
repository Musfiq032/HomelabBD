import { Model, Types } from 'mongoose';

export type IOTP = {
  _id: Types.ObjectId;
  phone: string;
  otp: string;
  otpExpires: Date;
  isVerified: Boolean
};

export type OTPModel = Model<IOTP, Record<string, unknown>>;
