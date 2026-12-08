import { z } from 'zod';
import { status } from './hospital.constant';

const createHospitalZodSchema = z.object({
  body: z.object({
    name: z
      .string({
        required_error: 'Name is required',
      })
      .min(3)
      .max(50)
      .trim(),
    address: z.string().trim().min(3).max(200).optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

const updateHospitalZodSchema = z.object({
  body: z.object({
    name: z.string().min(3).max(50).trim().optional(),
    address: z.string().min(3).max(200).trim().optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

export const HospitalValidation = {
  createHospitalZodSchema,
  updateHospitalZodSchema,
};
