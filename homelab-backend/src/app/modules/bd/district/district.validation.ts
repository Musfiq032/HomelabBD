import { z } from 'zod';

const createDistrictZodSchema = z.object({
  body: z.object({
    division_id: z.string({
      required_error: 'Division id is required',
    }),
    name: z.string({
      required_error: 'District name is required',
    }),
    bn_name: z.string({
      required_error: 'District bd name is required',
    }),
    lat: z.string({
      required_error: 'lat is required',
    }),
    long: z.string({
      required_error: 'long is required',
    }),
  }),
});

const updateDistrictZodSchema = z.object({
  body: z.object({
    division_id: z.string().optional(),
    name: z.string().optional(),
    bn_name: z.string().optional(),
    lat: z.string().optional(),
    long: z.string().optional(),
  }),
});

export const DistrictValidation = {
  createDistrictZodSchema,
  updateDistrictZodSchema,
};
