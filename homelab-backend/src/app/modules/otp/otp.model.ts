import { Schema, model } from 'mongoose';
import { OTPModel, IOTP } from './otp.interface';

const OTPSchema = new Schema<IOTP, OTPModel>(
  {
    phone: {
      type: String,
      trim: true,
      required: true,
    },
    otp: {
      type: String,
      trim: true,
      required: true,
    },
    otpExpires: {
      type: Date,
      required: true,
    },    
    isVerified: {
      type: Boolean,
      default: false,
    },    
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
  },
);

// Add a TTL index to automatically delete the document 60 minutes after otpExpires
OTPSchema.index({ otpExpires: 1 }, { expireAfterSeconds: 60 * 60  });

export const OTP = model<IOTP, OTPModel>(
  'OTP',
  OTPSchema,
);
