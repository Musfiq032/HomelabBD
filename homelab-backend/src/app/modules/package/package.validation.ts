import { z } from 'zod';
import { status } from './package.constant';
import mongoose from 'mongoose';

const createPackageZodSchema = z.object({
  body: z.object({
    name: z
      .string({
        required_error: 'Package Name is required',
      })
      .min(3)
      .max(100)
      .trim(),
    serviceGroup: z
      .string({ required_error: 'Package group is required!' })
      .refine(value => mongoose.Types.ObjectId.isValid(value), {
        message: 'Invalid group id',
      }),
    discountPercentage: z.coerce
      .number()
      .min(0, { message: 'Discount percentage must be at least 0' })
      .max(100),
    description: z.string().trim().min(5).max(500).optional(),
    services: z
      .array(
        z.string().refine(value => mongoose.Types.ObjectId.isValid(value), {
          message: 'Invalid service id',
        }),
      )
      .min(1, { message: 'At least one service must be selected' }),
    hospital: z.string().refine(
      value => {
        return mongoose.Types.ObjectId.isValid(value);
      },
      {
        message: 'Invalid hospital id',
      },
    ),
  }),
});

const updatePackageZodSchema = z.object({
  body: z.object({
    name: z
      .string({
        required_error: 'Package Name is required',
      })
      .min(3)
      .max(100)
      .trim()
      .optional(),
    serviceGroup: z
      .string({ required_error: 'Package group is required!' })
      .refine(value => mongoose.Types.ObjectId.isValid(value), {
        message: 'Invalid group id',
      }),
    discountPercentage: z.coerce
      .number()
      .min(0, { message: 'Discount percentage must be at least 0' })
      .max(100)
      .optional(),
    description: z.string().min(5).max(500).trim().optional(),
    services: z
      .array(
        z.string().refine(value => mongoose.Types.ObjectId.isValid(value), {
          message: 'Invalid service id',
        }),
      )
      .min(1, { message: 'At least one service must be selected' })
      .optional(),
    hospital: z
      .string()
      .refine(
        value => {
          return mongoose.Types.ObjectId.isValid(value);
        },
        {
          message: 'Invalid hospital id',
        },
      )
      .optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

export const PackageValidation = {
  createPackageZodSchema,
  updatePackageZodSchema,
};
