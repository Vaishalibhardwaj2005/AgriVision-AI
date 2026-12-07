import { z } from 'zod';

export const createAdvisorySchema = z.object({
  cropName: z.string().trim().min(2).max(60),
  diseaseName: z.string().trim().min(2).max(100),
  language: z.string().trim().min(2).max(20).default('en'),
  content: z.string().trim().min(10, 'Content must be at least 10 characters').max(10000),
});

export const updateAdvisorySchema = createAdvisorySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: 'Provide at least one field to update' });

export const listAdvisoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  crop: z.string().trim().max(60).optional(),
  disease: z.string().trim().max(100).optional(),
  language: z.string().trim().max(20).optional(),
});
