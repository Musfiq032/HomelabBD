import { z } from 'zod';
import { refundMethod } from './refund.constant';

const updateRefundZodSchema = z.object({
  body: z.object({
    amount: z.number().optional(),
    RefundMethod: z.enum([...refundMethod] as [string, ...string[]]).optional(),
    note: z.string().optional(),
  }),
});

export const RefundValidation = {
  updateRefundZodSchema,
};
