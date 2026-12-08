import { z } from 'zod';

const loginZodSchema = z.object({
  body: z.object({
    phone: z.string({
      required_error: 'Phone number is required',
    }),
    password: z.string({
      required_error: 'Password is required',
    }),
  }),
});

const refreshTokenZodSchema = z.object({
  cookies: z.object({
    refreshToken: z.string({
      required_error: 'Refresh Token is required',
    }),
  }),
});

const changePasswordZodSchema = z.object({
  body: z.object({
    oldPassword: z.string({
      required_error: 'Old password  is required',
    }),
    newPassword: z
      .string({ required_error: 'New password  is required' })
      .trim()
      .min(6, 'Password must be at least 6 characters long'),
  }),
});

const resetPasswordZodSchema = z.object({
  body: z.object({
    password: z
      .string({ required_error: 'Password is required' })
      .trim()
      .min(6, 'Password must be at least 6 characters long'),
  }),
});

const forgotPasswordZodSchema = z.object({
  body: z.object({
    phone: z
      .string({ required_error: 'Phone Number is required' })
      .regex(
        /^(013|014|015|016|017|018|019)\d{8}$/,
        'Invalid Bangladeshi phone number',
      ),
    otp: z.string({ required_error: 'Please provide a valid otp' }),
    password: z
      .string({ required_error: 'Password is required' })
      .trim()
      .min(6, 'Password must be at least 6 characters long'),
  }),
});

export const AuthValidation = {
  loginZodSchema,
  refreshTokenZodSchema,
  changePasswordZodSchema,
  resetPasswordZodSchema,
  forgotPasswordZodSchema,
};
