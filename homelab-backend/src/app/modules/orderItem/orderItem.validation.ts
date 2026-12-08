import { z } from 'zod';
import mongoose from 'mongoose';
import { reportStatus, status } from './orderItem.constant';

const updateOrderItemZodSchema = z.object({
  body: z.object({
    price: z.number().optional(),
    quantity: z.number().optional(),
    status: z
      .enum([...status] as [string, ...string[]])
      .optional(),
    reportStatus: z
      .enum([...reportStatus] as [string, ...string[]])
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

export const OrderItemValidation = {
  updateOrderItemZodSchema,
};
