import { z } from 'zod';
import { bonusType, status } from './bonusList.constant';

const createBonusListZodSchema = z.object({
  body: z
    .object({
      name: z
        .string({
          required_error: 'BonusList name is required',
        })
        .trim()
        .min(2),
      amount: z
        .number({
          required_error: 'BonusList amount is required',
        })
        .min(0),
      type: z.enum([...bonusType] as [string, ...string[]], {
        required_error: 'Bonus type is required',
      }),
      description: z.string().trim().min(3).optional(),
      status: z.enum([...status] as [string, ...string[]]).optional(),
    })
    .refine(
      data =>
        !(data.type === 'percentage' && (data.amount < 1 || data.amount > 100)),
      {
        message: 'Amount must be between 1 and 100 when type is "percentage"',
        path: ['amount'], // This points to the field that caused the error
      },
    )
    .refine(data => !(data.type === 'custom' && data.amount !== 0), {
      message: 'Amount must be 0 when type is "custom"',
      path: ['amount'], // This points to the field that caused the error
    })
    .refine(data => !(data.type === 'fixed' && data.amount < 1), {
      message: 'Amount must be greater than or equal to 1 when type is "fixed"',
      path: ['amount'], // This points to the field that caused the error
    }),
});

const updateBonusListZodSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).optional(),
      amount: z.number().min(0),
      type: z.enum([...bonusType] as [string, ...string[]]).optional(),
      description: z.string().trim().min(3).optional(),
      status: z.enum([...status] as [string, ...string[]]).optional(),
    })
    .refine(
      data =>
        !(data.type === 'percentage' && (data.amount < 1 || data.amount > 100)),
      {
        message: 'Amount must be between 1 and 100 when type is "percentage"',
        path: ['amount'], // This points to the field that caused the error
      },
    )
    .refine(data => !(data.type === 'custom' && data.amount !== 0), {
      message: 'Amount must be 0 when type is "custom"',
      path: ['amount'], // This points to the field that caused the error
    })
    .refine(data => !(data.type === 'fixed' && data.amount < 1), {
      message: 'Amount must be greater than or equal to 1 when type is "fixed"',
      path: ['amount'], // This points to the field that caused the error
    }),
});

export const BonusListValidation = {
  createBonusListZodSchema,
  updateBonusListZodSchema,
};
