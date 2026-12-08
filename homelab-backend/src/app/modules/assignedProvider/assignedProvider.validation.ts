import { z } from 'zod';
import { status, timeSlot } from './assignedProvider.constant';
import mongoose from 'mongoose';

const parseDate = (value: string) => {
  const parsedDate = new Date(value);
  return !isNaN(parsedDate.getTime()) ? parsedDate : null;
};

const createAssignedProviderZodSchema = z.object({
  body: z.object({
    provider: z
      .string({
        required_error: 'Provider is required',
      })
      .refine(
        value => {
          return mongoose.Types.ObjectId.isValid(value);
        },
        {
          message: 'Invalid provider id',
        },
      ),
    ORDERID: z.string({
      required_error: 'Order id is required',
    }),
    scheduledDate: z
      .string({
        required_error: 'Scheduled date is required',
      })
      .refine(value => parseDate(value) !== null, {
        message: 'Invalid Scheduled date',
      })
      .refine(
        value => {
          const sampleDate = parseDate(value);
          const today = new Date();
          // set time to 00:00 to ignore time portion
          today.setHours(0, 0, 0, 0);
          return sampleDate !== null && sampleDate >= today;
        },
        {
          message: 'Scheduled date cannot be in the past',
        },
      ),
    timeSlot: z.enum([...timeSlot] as [string, ...string[]]),
  }),
});

const updateAssignedProviderZodSchema = z.object({
  body: z.object({
    provider: z
      .string()
      .refine(
        value => {
          return mongoose.Types.ObjectId.isValid(value);
        },
        {
          message: 'Invalid provider id',
        },
      )
      .optional(),
    ORDERID: z.string().optional(),
    scheduledDate: z
      .string()
      .refine(value => parseDate(value) !== null, {
        message: 'Invalid Scheduled date',
      })
      .optional(),
    timeSlot: z.enum([...timeSlot] as [string, ...string[]]).optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

const calcelAssignedProviderZodSchema = z.object({
  body: z.object({
    cancellationReason: z
      .string({
        required_error: 'Cancellation reason is required',
      })
      .min(3)
      .max(300),
  }),
});

const payProviderBillZodSchema = z.object({
  body: z.object({
    amount: z
      .number({
        required_error: 'Amount is required',
      })
      .min(0)
  }),
});

const getAvailableAssignedProviderZodSchema = z.object({
  body: z.object({
    scheduledDate: z
      .string({
        required_error: 'Scheduled date is required',
      })
      .refine(value => parseDate(value) !== null, {
        message: 'Invalid Scheduled date',
      }),
  }),
});

export const AssignedProviderValidation = {
  createAssignedProviderZodSchema,
  updateAssignedProviderZodSchema,
  calcelAssignedProviderZodSchema,
  payProviderBillZodSchema,
  getAvailableAssignedProviderZodSchema
};
