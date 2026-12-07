import { z } from 'zod';

const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid id');

// Multipart text fields arrive as strings, and empty inputs arrive as "".
const optionalText = (max) =>
  z.preprocess((v) => (v === '' ? undefined : v), z.string().trim().max(max).optional());

export const predictBodySchema = z.object({
  farmId: objectId,
  cropName: optionalText(60),
  language: optionalText(20),
});

export const historyQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  crop: z.string().trim().max(60).optional(),
  disease: z.string().trim().max(80).optional(),
  farmId: objectId.optional(),
  healthy: z.enum(['true', 'false']).optional(),
  from: z.string().trim().refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid date').optional(),
  to: z.string().trim().refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid date').optional(),
  sort: z.enum(['newest', 'oldest']).default('newest'),
  // Admin-only options (ignored for farmers)
  userId: objectId.optional(),
  all: z.enum(['true', 'false']).optional(),
});
