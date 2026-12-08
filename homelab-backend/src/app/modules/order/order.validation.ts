import { z } from 'zod';
import {
  orderType,
  paymentMethod,
  refundMethod,
  status,
} from './order.constant';
import mongoose from 'mongoose';
import { timeSlot } from '../assignedProvider/assignedProvider.constant';

const parseDate = (value: string) => {
  const parsedDate = new Date(value);
  return !isNaN(parsedDate.getTime()) ? parsedDate : null;
};

const objectIdSchema = z
  .string()
  .refine(val => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid ObjectId',
  });

const createOrderZodSchema = z.object({
  body: z.object({
    patient: z.object({
      name: z
        .string({
          required_error: 'Patient name is required',
        })
        .trim()
        .min(2),
      // Replace DOB with age
      age: z
        .object({
          year: z
            .number({
              required_error: 'Age year is required',
            })
            .min(0, 'Year must be at least 0')
            .max(150, 'Year must be less than or equal to 150')
            .default(0),
          month: z
            .number()
            .min(0, 'Month must be at least 0')
            .max(11, 'Month must be less than 12')
            .default(0),
          day: z
            .number()
            .min(0, 'Day must be at least 0')
            .max(31, 'Day must be less than or equal to 31')
            .default(0),
        })
        .optional(),
      gender: z
        .enum(['male', 'female', 'other'] as [string, ...string[]])
        .optional(),
      // gender: z.enum(['male', 'female', 'other'] as [string, ...string[]], {
      //   required_error: 'Patient age is required',
      // }),
      contactNo: z
        .string({ required_error: 'Contact Number is required' })
        .regex(
          /^(013|014|015|016|017|018|019)\d{8}$/,
          'Invalid Bangladeshi phone number',
        ),
      email: z.string().email().optional(),
      address: z.string({
        required_error: 'Patient address is required',
      }),
      thana: z
        .string({
          required_error: 'Area/Thana is required',
        })
        .optional(),
      district: z
        .string({
          required_error: 'District is required',
        })
        .optional(),
    }),
    type: z.enum([...orderType] as [string, ...string[]]),
    discountPercent: z.number().min(0).max(100).default(0),
    discountAmount: z.number().min(0).default(0),
    receivedAmount: z.number().min(0).default(0),
    collectionCharge: z
      .number({ required_error: 'Sample collection charge is required' })
      .min(0)
      .max(500),
    materialCost: z
      .number({ required_error: 'Meterial cost is required' })
      .min(0)
      .max(300),
    referredBy: z.string().trim().optional(),
    orderItems: z
      .array(objectIdSchema)
      .nonempty({ message: 'Order items cannot be empty' }),
    package: objectIdSchema.optional(),
    hospital: objectIdSchema,
    HID: z.string().optional(),
    sampleCollectionDate: z
      .string({
        required_error: 'Sample collection date is required',
      })
      .refine(value => parseDate(value) !== null, {
        message: 'Invalid sample collection date',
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
          message: 'Sample collection date cannot be in the past',
        },
      )
      .optional(),
    timeSlot: z.enum([...timeSlot] as [string, ...string[]]).optional(),
    reportMode: z.enum(['hard-copy', 'soft-copy', 'both'] as [
      string,
      ...string[],
    ]),
    payment: z
      .object({
        paymentMethod: z
          .enum([...paymentMethod] as [string, ...string[]], {
            required_error: 'Payment method is required',
          })
          .default('cash'),
        note: z.string().optional(),
      })
      .optional(),
    note: z.string().optional(),
  }),
});

const updateOrderZodSchema = z.object({
  body: z.object({
    patient: z
      .object({
        name: z
          .string({
            required_error: 'Patient name is required',
          })
          .trim()
          .min(2),
        // Replace DOB with age
        age: z
          .object({
            year: z
              .number({
                required_error: 'Age year is required',
              })
              .min(0, 'Year must be at least 0')
              .max(150, 'Year must be less than or equal to 150')
              .default(0),
            month: z
              .number()
              .min(0, 'Month must be at least 0')
              .max(11, 'Month must be less than 12')
              .default(0),
            day: z
              .number()
              .min(0, 'Day must be at least 0')
              .max(31, 'Day must be less than or equal to 31')
              .default(0),
          })
          .optional(),
        gender: z
          .enum(['male', 'female', 'other'] as [string, ...string[]])
          .optional(),
        contactNo: z
          .string({ required_error: 'Contact Number is required' })
          .regex(
            /^(013|014|015|016|017|018|019)\d{8}$/,
            'Invalid Bangladeshi phone number',
          ),
        email: z.string().email().optional(),
        address: z.string({
          required_error: 'Patient address is required',
        }),
        thana: z.string().optional(),
        district: z.string().optional(),
      })
      .optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
    note: z.string().optional(),
    HID: z.string().optional(),
    sampleCollectionDate: z
      .string({
        required_error: 'Sample collection date is required',
      })
      .refine(value => parseDate(value) !== null, {
        message: 'Invalid sample collection date',
      })
      .optional(),
    timeSlot: z.enum([...timeSlot] as [string, ...string[]]).optional(),
  }),
});

const dueCollectionOrderZodSchema = z.object({
  body: z.object({
    receivedAmount: z
      .number({
        required_error: 'Received amount is required',
      })
      .min(1),
    payment: z.object({
      paymentMethod: z.enum([...paymentMethod] as [string, ...string[]], {
        required_error: 'Payment method is required',
      }),
      note: z.string().optional(),
    }),
  }),
});

const refundOrderZodSchema = z.object({
  body: z.object({
    refund: z.object(
      {
        refundMethod: z.enum([...refundMethod] as [string, ...string[]], {
          required_error: 'Refund method is required',
        }),
        note: z.string().optional(),
      },
      { required_error: 'Refund method is required' },
    ),
  }),
});

const getMyReportsZodSchema = z.object({
  body: z.object({
    contactNo: z.string({
      required_error: 'Please provide your registered contact not',
    }),
    ORDERID: z.string({ required_error: 'Please provide a valid order id' }),
  }),
});

export const OrderValidation = {
  createOrderZodSchema,
  updateOrderZodSchema,
  dueCollectionOrderZodSchema,
  refundOrderZodSchema,
  getMyReportsZodSchema,
};
