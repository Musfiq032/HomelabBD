import { z } from 'zod';
import { status } from './banner.constant';

const createBannerZodSchema = z.object({
  body: z.object({
    title: z
      .string({
        required_error: 'Title is required',
      })
      .min(3)
      .max(100)
      .trim(),
    description: z.string().min(3).max(300).trim().optional(),
    link: z.string().trim().url().optional(),
    target: z
      .enum(['_blank', '_self'] as [string, ...string[]])
      .default('_self')
      .optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

const updateBannerZodSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(100).trim().optional(),
    description: z.string().min(3).max(300).trim().optional(),
    link: z.string().trim().url().optional(),
    target: z
      .enum(['_blank', '_self'] as [string, ...string[]])
      .default('_self'),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

export const BannerValidation = {
  createBannerZodSchema,
  updateBannerZodSchema,
};
