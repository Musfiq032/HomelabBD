import { z } from 'zod';
import { status } from './expenseCategory.constant';

const createExpenseCategoryZodSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: 'Expense category name is required',
    }),
  }),
});

const updateExpenseCategoryZodSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

export const ExpenseCategoryValidation = {
  createExpenseCategoryZodSchema,
  updateExpenseCategoryZodSchema,
};
