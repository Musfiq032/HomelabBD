import { z } from 'zod';
import mongoose from 'mongoose';

const parseDate = (value: string) => {
  const parsedDate = new Date(value);
  return !isNaN(parsedDate.getTime()) ? parsedDate : null;
};

const createCommissionReceivedZodSchema = z.object({
  body: z.object({
    hospital: z
      .string({
        required_error: 'Hospital is required',
      })
      .refine(
        value => {
          return mongoose.Types.ObjectId.isValid(value);
        },
        {
          message: 'Invalid hospital id',
        },
      ),
    ORDERID: z.string({
      required_error: 'Order id is required',
    }),
    amount: z.number({
      required_error: 'Amount is required',
    }).min(0),
    note: z.string().min(3).max(300).optional(),
  }),
});

const updateCommissionReceivedZodSchema = z.object({
  body: z.object({
    hospital: z
      .string({
        required_error: 'Hospital is required',
      })
      .refine(
        value => {
          return mongoose.Types.ObjectId.isValid(value);
        },
        {
          message: 'Invalid hospital id',
        },
      ).optional(),
    ORDERID: z.string().optional(),
    amount: z.number().min(0).optional(),
    note: z.string().min(3).max(300).optional(),
  }),
});


export const CommissionReceivedValidation = {
  createCommissionReceivedZodSchema,
  updateCommissionReceivedZodSchema,
};
