import { z } from 'zod';

const createCouponZodSchema = z.object({
  body: z
    .object({
      code: z.string({
        required_error: 'Coupon code is required',
      }),
      description: z.string().optional(),
      type: z.enum(['flat', 'percent'] as [string, ...string[]], {
        required_error: 'Coupon type is required',
      }),
      value: z.number({
        required_error: 'Coupon value is required',
      }),
      validFrom: z
        .string()
        .date()
        .transform(val => new Date(val))
        .optional(),
      validTo: z
        .string()
        .date()
        .transform(val => new Date(val))
        .optional(),
      isActive: z.boolean().default(true),
      globalLimit: z.number().optional(),
      userLimit: z.number().optional(),
      targetUsers: z.array(z.string()).optional(), // Array of User IDs
      maxDiscount: z.number().optional(), // Only needed if type is 'percent'
      minOrderAmount: z.number().default(0),
    })
    .superRefine((data, ctx) => {
      // If type is 'percent', value must be <= 100
      if (data.type === 'percent' && data.value > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Percentage value cannot exceed 100',
          path: ['value'],
        });
      }

      // (Optional) If type is 'percent', maxDiscount is required
      if (data.type === 'percent' && data.maxDiscount === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'maxDiscount is required for percentage-based coupons',
          path: ['maxDiscount'],
        });
      }
    }),
});

const updateCouponZodSchema = z.object({
  body: z.object({
    code: z.string().optional(),
    type: z.enum(['flat', 'percent'] as [string, ...string[]]).optional(),
    value: z.number().optional(),
    description: z.string().optional(),
    validFrom: z
      .string()
      .date()
      .transform(val => new Date(val))
      .optional(),
    validTo: z
      .string()
      .date()
      .transform(val => new Date(val))
      .optional(),
    isActive: z.boolean().optional(),
    globalLimit: z.number().optional(),
    userLimit: z.number().optional(),
    targetUsers: z.array(z.string()).optional(),
    maxDiscount: z.number().optional(),
    minOrderAmount: z.number().default(0).optional(),
  }),
});

const applyCouponZodSchema = z.object({
  body: z.object({
    code: z.string({ required_error: 'Coupon code is required' }),
    subtotal: z.number({ required_error: 'Subtotal is required' }),
  }),
});

export const CouponValidation = {
  createCouponZodSchema,
  updateCouponZodSchema,
  applyCouponZodSchema,
};
