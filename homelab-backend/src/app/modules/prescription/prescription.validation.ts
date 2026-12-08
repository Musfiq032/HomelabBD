import { z } from 'zod';
import { status } from './prescription.constant';

const createPrescriptionZodSchema = z.object({
  body: z.object({
    name: z
      .string({
        required_error: 'Patient name is required',
      })
      .min(3, { message: 'Name must contain at least 3 characters' })
      .max(100, { message: 'Name max contain 100 characters' })
      .trim(),
    contactNo: z
      .string({ required_error: 'Contact Number is required' })
      .regex(
        /^(013|014|015|016|017|018|019)\d{8}$/,
        'Invalid Bangladeshi phone number',
      ),
  }),
});

const updatePrescriptionZodSchema = z.object({
  body: z.object({
    name: z.string().min(3).max(100).trim().optional(),
    contactNo: z
      .string({ required_error: 'Contact Number is required' })
      .regex(
        /^(013|014|015|016|017|018|019)\d{8}$/,
        'Invalid Bangladeshi phone number',
      ),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

export const PrescriptionValidation = {
  createPrescriptionZodSchema,
  updatePrescriptionZodSchema,
};
