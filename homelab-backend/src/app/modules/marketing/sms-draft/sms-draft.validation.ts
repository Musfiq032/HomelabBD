import { z } from 'zod';
import { status } from './sms-draft.constant';

const createSMSDraftZodSchema = z.object({
  body: z.object({
    message: z
      .string({
        required_error: 'Bkash Nnumber is required',
      })
      .trim()
      .max(305, { message: 'SMS can contain maximun 305 character' }),
  }),
});

const updateSMSDraftZodSchema = z.object({
  body: z.object({
    message: z
      .string()
      .trim()
      .max(305, { message: 'SMS can contain maximun 305 character' })
      .optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

export const SMSDraftValidation = {
  createSMSDraftZodSchema,
  updateSMSDraftZodSchema,
};
