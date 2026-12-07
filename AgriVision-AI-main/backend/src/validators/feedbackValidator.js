import { z } from 'zod';

export const createFeedbackSchema = z.object({
  scanId: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid scanId'),
  rating: z.number().int().min(1).max(5),
  isPredictionCorrect: z.boolean(),
  comment: z.string().trim().max(1000).optional(),
});

export const listFeedbackQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
