import { z } from 'zod';

const createDivisionZodSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: 'Division name is required',
    }),
    bn_name: z.string({
      required_error: 'Division bd name is required',
    }),
    lat: z.string({
      required_error: 'lat is required',
    }),
    long: z.string({
      required_error: 'long is required',
    }),
  }),
});

const updateDivisionZodSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    bn_name: z.string().optional(),
    lat: z.string().optional(),
    long: z.string().optional(),
  }),
});

export const DivisionValidation = {
  createDivisionZodSchema,
  updateDivisionZodSchema,
};
