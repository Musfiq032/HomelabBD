import { z } from 'zod';
import { gender, role, status } from './user.constant';

const signupUserZodSchema = z.object({
  body: z.object({
    phone: z
      .string({ required_error: 'Phone Number is required' })
      .regex(
        /^(013|014|015|016|017|018|019)\d{8}$/,
        'Invalid Bangladeshi phone number',
      ),
    password: z
      .string({ required_error: 'Password is required' })
      .trim()
      .min(4, 'Password must be at least 4 characters long'),
    role: z.enum([...role] as [string, ...string[]]).optional(),
    name: z
      .string({ required_error: 'Name is required' })
      .trim()
      .min(3, 'Name must be at least 3 characters long'),
    email: z.string().email('Invalid email').optional(),
    DOB: z
      .string()
      .refine(val => !isNaN(Date.parse(val)), {
        message: 'Invalid date format. Expected YYYY-MM-DD',
      })
      .transform(val => new Date(val)) // Convert to Date object
      .refine(date => date <= new Date(), {
        message: 'Date of Birth cannot be in the future',
      })
      .optional(),
    gender: z.enum([...gender] as [string, ...string[]]).optional(),
    address: z.string().optional(),
    referredBy: z
      .string()
      .regex(
        /^(013|014|015|016|017|018|019)\d{8}$/,
        'Invalid Bangladeshi phone number',
      )
      .optional(),
  }),
});

const createUserZodSchema = z.object({
  body: z.object({
    phone: z.string({ required_error: 'Phone Number is required' }),
    password: z
      .string({ required_error: 'Password is required' })
      .trim()
      .min(4, 'Password must be at least 4 characters long'),
    role: z.enum([...role] as [string, ...string[]]).optional(),
    permission: z.array(z.string()).optional(),
    area: z.array(z.string()).optional(),
    name: z
      .string({ required_error: 'Name is required' })
      .trim()
      .min(3, 'Name must be at least 3 characters long'),
    email: z.string().email('Invalid email').optional(),
    DOB: z
      .string()
      .refine(val => !isNaN(Date.parse(val)), {
        message: 'Invalid date format. Expected YYYY-MM-DD',
      })
      .transform(val => new Date(val)) // Convert to Date object
      .refine(date => date <= new Date(), {
        message: 'Date of Birth cannot be in the future',
      })
      .optional(),
    gender: z.enum([...gender] as [string, ...string[]]),
    address: z.string().optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

const updateUserZodSchema = z
  .object({
    body: z.object({
      phone: z.string().optional(), // Default phone validation
      password: z
        .string({ required_error: 'Password is required' })
        .trim()
        .min(6, 'Password must be at least 6 characters long')
        .optional(),
      role: z.enum([...role] as [string, ...string[]]).optional(),
      permission: z.array(z.string()).optional(),
      area: z.array(z.string()).optional(),
      name: z
        .string({ required_error: 'Name is required' })
        .trim()
        .min(3, 'Name must be at least 3 characters long')
        .optional(),
      email: z.string().email('Invalid email').optional(),
      DOB: z
        .string()
        .refine(val => !isNaN(Date.parse(val)), {
          message: 'Invalid date format. Expected YYYY-MM-DD',
        })
        .transform(val => new Date(val)) // Convert to Date object
        .refine(date => date <= new Date(), {
          message: 'Date of Birth cannot be in the future',
        })
        .optional(),
      gender: z.enum([...gender] as [string, ...string[]]).optional(),
      address: z.string().optional(),
      status: z.enum([...status] as [string, ...string[]]).optional(),
    }),
  })
  .superRefine((data, ctx) => {
    if (data.body.role === 'patient') {
      if (
        data.body.phone &&
        !/^(013|014|015|016|017|018|019)\d{8}$/.test(data.body.phone)
      ) {
        ctx.addIssue({
          code: 'custom', // Required for Zod's issue structure
          path: ['body', 'phone'],
          message: 'Invalid Bangladeshi phone number',
        });
      }
    }
  });

export const UserValidation = {
  signupUserZodSchema,
  createUserZodSchema,
  updateUserZodSchema,
};
