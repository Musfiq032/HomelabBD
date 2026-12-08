import { z } from 'zod';
import { paymentMethod } from './bonus.constant';

const createBonusZodSchema = z.object({
  body: z.object({
    employeeId: z.string({
      required_error: 'Employee id is required',
    }),
    bonus: z
      .string({
        required_error: 'Bonus title is required',
      })
      .trim()
      .min(2),
    amount: z
      .number({
        required_error: 'Amount is required',
      })
      .min(1, { message: 'Paid amount must be greater than or equal to 1' }),
    paymentMethod: z.enum([...paymentMethod] as [string, ...string[]], {
      required_error: 'Payment method is required',
    }),
    note: z.string().trim().min(2).optional(),
  }),
});

export const BonusValidation = {
  createBonusZodSchema,
};
