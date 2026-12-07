import { z } from 'zod';

const text = (max = 100) => z.string().trim().min(1).max(max);

const objectId = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid id');

export const AREA_UNITS = ['acre', 'hectare', 'bigha', 'sq_meter'];

export const createFarmSchema = z.object({
  farmName: z.string().trim().min(2, 'Farm name must be at least 2 characters').max(100),
  location: text(150).optional(),
  state: text(60).optional(),
  district: text(60).optional(),
  village: text(60).optional(),
  area: z.coerce.number().positive('Area must be greater than 0').max(1_000_000).optional(),
  areaUnit: z.enum(AREA_UNITS).optional(),
  soilType: text(50).optional(),
  irrigationType: text(50).optional(),
  crops: z.array(text(60)).max(30).optional(),
});

export const updateFarmSchema = createFarmSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: 'Provide at least one field to update' });

export const listFarmsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().trim().max(60).optional(),
  ownerId: objectId.optional(), // admin only (ignored for farmers)
});
