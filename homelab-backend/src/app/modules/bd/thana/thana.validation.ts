import { z } from 'zod';

const createThanaZodSchema = z.object({
  body: z.object({
    district_id: z.string({
      required_error: 'District id is required',
    }),
    name: z.string({
      required_error: 'Thana name is required',
    }),
    bn_name: z.string({
      required_error: 'Thana bd name is required',
    }),
  }),
});

const updateThanaZodSchema = z.object({
  body: z.object({
    district_id: z.string().optional(),
    name: z.string().optional(),
    bn_name: z.string().optional(),
  }),
});

export const ThanaValidation = {
  createThanaZodSchema,
  updateThanaZodSchema,
};
