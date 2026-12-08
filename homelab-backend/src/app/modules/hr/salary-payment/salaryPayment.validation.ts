import { z } from 'zod';
import { paymentMethod } from './salaryPayment.constant';

const updateSalaryPaymentZodSchema = z.object({
  body: z.object({
    amount: z.number().optional(),
    paymentMethod: z
      .enum([...paymentMethod] as [string, ...string[]])
      .optional(),
    note: z.string().optional(),
  }),
});

export const SalaryPaymentValidation = {
  updateSalaryPaymentZodSchema,
};
