import mongoose from 'mongoose';
import { z } from 'zod';

const createReportZodSchema = z.object({
  body: z.object({
    ORDERID: z
      .string({
        required_error: 'ORDERID is required',
      })
      .trim(),
    services: z
      .array(
        z.string().refine(val => mongoose.Types.ObjectId.isValid(val), {
          message: 'Each service must be a valid MongoDB ObjectId',
        }),
      )
      .nonempty(),
  }),
});

export const ReportValidation = {
  createReportZodSchema,
};
