import { z } from 'zod';
import { status } from './rating.constant';
import mongoose from 'mongoose';

const objectIdSchema = z
  .string()
  .refine(val => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid Service ID',
  });

const createRatingZodSchema = z.object({
  body: z.object({
    ORDERID: z.string({
      required_error: 'ORDERID is required',
    }),
    message: z
      .string({
        required_error: 'Message is required',
      })
      .min(3, {
        message: 'Message must be at least 3 character long',
      })
      .max(500, {
        message: 'Message must be at most 500 character long',
      }),
    rating: z
      .number({
        required_error: 'Rating is required',
      })
      .min(1, {
        message: 'Rating must be at least 1',
      })
      .max(5, {
        message: 'Rating must be at most 5',
      }),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

const updateRatingZodSchema = z.object({
  body: z.object({
    ORDERID: z.string().optional(),
    message: z
      .string()
      .min(3, {
        message: 'Message must be at least 3 character long',
      })
      .max(500, {
        message: 'Message must be at most 500 character long',
      })
      .optional(),
    rating: z
      .number()
      .min(1, {
        message: 'Rating must be at least 1',
      })
      .max(5, {
        message: 'Rating must be at most 5',
      })
      .optional(),
    status: z.enum([...status] as [string, ...string[]]).optional(),
  }),
});

export const RatingValidation = {
  createRatingZodSchema,
  updateRatingZodSchema,
};
