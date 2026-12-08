import { z } from 'zod';
import { status } from './designation.constant';

const createDesignationZodSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: 'Designation name is required',
    }),
    description: z.string().optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

const updateDesignationZodSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    description: z.string().optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

export const DesignationValidation = {
  createDesignationZodSchema,
  updateDesignationZodSchema,
};
