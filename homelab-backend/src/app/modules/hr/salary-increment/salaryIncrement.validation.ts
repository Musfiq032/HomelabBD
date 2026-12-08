import { z } from 'zod';
import mongoose from 'mongoose';

const createSalaryIncrementZodSchema = z.object({
  body: z.object({
    employeeId: z.string({
      required_error: 'Employee id is required',
    }),
    baseSalary: z
      .number({
        required_error: 'Basic salary amount is required',
      })
      .min(0),
    salary: z
      .number({
        required_error: 'Total salary amount is required',
      })
      .min(0),
    reason: z
      .string({ required_error: 'Increment reason is required' })
      .trim()
      .min(2),
  }),
});

const updateSalaryIncrementZodSchema = z.object({
  body: z.object({
    baseSalary: z.number().min(0).optional(),
    salary: z.number().min(0).optional(),
    reason: z
      .string({ required_error: 'Increment reason is required' })
      .trim()
      .min(2)
      .optional(),
  }),
});

export const SalaryIncrementValidation = {
  createSalaryIncrementZodSchema,
  updateSalaryIncrementZodSchema,
};
