import { z } from 'zod';
import { paymentStatus } from './accounts.constant';
import mongoose from 'mongoose';

const orderManageZodSchema = z.object({
  body: z.object({
    price: z.number().optional(),
    quantity: z.number().optional(),
    paymentStatus: z
      .enum([...paymentStatus] as [string, ...string[]])
      .optional(),
    service: z
      .string()
      .refine(
        value => {
          return mongoose.Types.ObjectId.isValid(value);
        },
        {
          message: 'Invalid service id',
        },
      )
      .optional(),
  }),
});

export const OrderManageZodSchemaValidation = {
  orderManageZodSchema,
};
