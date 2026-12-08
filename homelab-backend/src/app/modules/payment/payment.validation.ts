import { z } from 'zod';
import { paymentMethod } from './payment.constant';

const updatePaymentZodSchema = z.object({
  body: z.object({
    amount: z.number().optional(),
    discount: z.number().optional(),
    paymentMethod: z
      .enum([...paymentMethod] as [string, ...string[]])
      .optional(),
    note: z.string().optional(),
  }),
});

export const PaymentValidation = {
  updatePaymentZodSchema,
};
