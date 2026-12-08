import { z } from 'zod';
import { status } from './department.constant';

const createDepartmentZodSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: 'Department name is required',
    }),
    description: z.string().optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

const updateDepartmentZodSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    description: z.string().optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

export const DepartmentValidation = {
  createDepartmentZodSchema,
  updateDepartmentZodSchema,
};
