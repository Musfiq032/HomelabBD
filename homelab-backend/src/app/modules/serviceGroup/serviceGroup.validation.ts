import { z } from 'zod';
import { type } from './serviceGroup.constant';

const createServiceGroupZodSchema = z.object({
  body: z.object({
    name: z
      .string({
        required_error: 'Service group name is required',
      })
      .trim()
      .min(3),
    type: z.enum([...type] as [string, ...string[]]).optional(),
  }),
});

const updateServiceGroupZodSchema = z.object({
  body: z.object({
    name: z.string().trim().min(3).optional(),
    type: z.enum([...type] as [string, ...string[]]).optional(),
  }),
});

export const ServiceGroupValidation = {
  createServiceGroupZodSchema,
  updateServiceGroupZodSchema,
};
