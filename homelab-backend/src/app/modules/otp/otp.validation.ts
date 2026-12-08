import { z } from 'zod';

const sendOtpZodSchema = z.object({
  body: z.object({
    phone: z
      .string({ required_error: 'Phone Number is required' })
      .regex(/^(013|014|015|016|017|018|019)\d{8}$/, 'Invalid Bangladeshi phone number'),
  }),
});

const verifyOtpZodSchema = z.object({
  body: z.object({
    phone: z
      .string({ required_error: 'Phone Number is required' })
      .regex(/^(013|014|015|016|017|018|019)\d{8}$/, 'Invalid Bangladeshi phone number'),
    otp: z
      .string({ required_error: 'OTP is required' })
      .regex(/^\d{6}$/, 'OTP must be a 6-digit number'), // Ensures exactly 6 digits
  }),
});

export const OTPValidation = {
  sendOtpZodSchema,
  verifyOtpZodSchema
};
