import { z } from 'zod';
import { status } from './serviceDivision.constant';

const createServiceDivisionZodSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: 'Service division name is required',
    }),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

const updateServiceDivisionZodSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

export const ServiceDivisionValidation = {
  createServiceDivisionZodSchema,
  updateServiceDivisionZodSchema,
};
