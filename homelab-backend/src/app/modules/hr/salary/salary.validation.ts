import { z } from 'zod';
import mongoose from 'mongoose';
import { months } from './salary.constant';
import { paymentMethod } from '../salary-payment/salaryPayment.constant';

const createSalaryZodSchema = z.object({
  body: z.object({
    employeeId: z.string({
      required_error: 'Employee id is required',
    }),
    month: z.enum([...months] as [string, ...string[]], {
      required_error: 'Month is required',
    }),
    year: z.string({
      required_error: 'Year is required',
    }),
    paid: z
      .number({
        required_error: 'Paid amount is required',
      })
      .min(1, { message: 'Paid amount must be greater than or equal to 1' }),
    deduction: z
      .number({
        required_error: 'Deduction amount is required',
      })
      .min(0, { message: 'Deduction must be greater than or equal to 0' }),
    paymentMethod: z.enum([...paymentMethod] as [string, ...string[]], {
      required_error: 'Payment method is required',
    }),
    note: z.string().trim().min(2).optional(),
  }),
});

const duePaymentSalaryZodSchema = z.object({
  body: z.object({
    paid: z
      .number({
        required_error: 'Paid amount is required',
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

export const SalaryValidation = {
  createSalaryZodSchema,
  duePaymentSalaryZodSchema,
};
