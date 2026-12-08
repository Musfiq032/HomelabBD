import { z } from 'zod';
import mongoose from 'mongoose';

const createReportDispatchZodSchema = z.object({
  body: z.object({
    ORDERID: z.string({
      required_error: 'Order id is required',
    }),
    deliveryMethod: z.string({
      required_error: 'Delivery Method is required',
    }),
    note: z.string().min(3).max(300).optional(),
  }),
});

const updateReportDispatchZodSchema = z.object({
  body: z.object({
    ORDERID: z.string().optional(),
    deliveryMethod: z.string().optional(),
    note: z.string().min(3).max(300).optional(),
  }),
});


export const ReportDispatchValidation = {
  createReportDispatchZodSchema,
  updateReportDispatchZodSchema,
};
