import { z } from 'zod';
import { status } from './service.constant';
import mongoose from 'mongoose';

// Schema for the priceVariant array items
const priceVariantItemSchema = z.object({
  hospital: z.string({
    required_error: 'Hospital is required for price variant',
  }),
  code: z.string({
    required_error: 'Code is required for price variant',
  }),
  price: z
    .number({
      required_error: 'Price is required for price variant',
    })
    .min(0, { message: 'Price must be 0 or more' }),
  B2B: z
    .number({
      required_error: 'B2B Price is required for price variant',
    })
    .min(0, { message: 'Price must be 0 or more' }),
  agent: z
    .number({
      required_error: 'Agent Price is required for price variant',
    })
    .min(0, { message: 'Price must be 0 or more' }),
  discount: z
    .number({
      required_error: 'Discount percentage is required for price variant',
    })
    .min(0, { message: 'Discount percentage must be 0 to 100' })
    .max(100, { message: 'Discount percentage must be 0 to 100' }),
});

const createServiceZodSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: 'Service name is required',
    }),
    description: z.string().trim().min(3).max(500).optional(),
    sampleType: z.string().trim().max(50).optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
    price: z
      .number({
        required_error: 'Service price is required',
      })
      .min(0),
    priceVariant: z.array(priceVariantItemSchema).optional().default([]), // optional, default to empty array
    servicePeriod: z
      .number({
        required_error: 'Service period is required',
      })
      .min(0)
      .optional(),
    serviceDivision: z
      .string({
        required_error: 'Service division is required',
      })
      .refine(
        value => {
          return mongoose.Types.ObjectId.isValid(value);
        },
        {
          message: 'Invalid service division id',
        },
      ),
    serviceGroup: z
      .string({
        required_error: 'Service group is required',
      })
      .refine(
        value => {
          return mongoose.Types.ObjectId.isValid(value);
        },
        {
          message: 'Invalid service group id',
        },
      ),
  }),
});

const updateServiceZodSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    description: z.string().trim().min(3).max(500).optional(),
    sampleType: z.string().trim().max(50).optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
    price: z.number().min(0).optional(),
    priceVariant: z.array(priceVariantItemSchema).optional(),
    servicePeriod: z.number().min(0).optional(),
    serviceDivision: z
      .string()
      .refine(
        value => {
          return mongoose.Types.ObjectId.isValid(value);
        },
        {
          message: 'Invalid service division id',
        },
      )
      .optional(),
    serviceGroup: z
      .string()
      .refine(
        value => {
          return mongoose.Types.ObjectId.isValid(value);
        },
        {
          message: 'Invalid service group id',
        },
      )
      .optional(),
  }),
});

export const ServiceValidation = {
  createServiceZodSchema,
  updateServiceZodSchema,
};
