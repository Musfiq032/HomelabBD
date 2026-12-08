import { z } from 'zod';

const createSMSZodSchema = z.object({
  body: z.object({
    numbers: z
      .string({
        required_error: 'Numbers is required',
      })
      .trim()
      .regex(/^[0-9+, ]+$/, {
        message: 'Numbers can only contain digits (0-9), +, commas, and spaces',
      }),
    message: z
      .string({
        required_error: 'Message is required',
      })
      .trim()
      .min(3, { message: 'Message must be at least 3 characters long' })
      .max(305, { message: 'Message cannot exceed 160 characters' }),
    note: z.string().trim().optional(),
  }),
});

export const SMSValidation = {
  createSMSZodSchema,
};
