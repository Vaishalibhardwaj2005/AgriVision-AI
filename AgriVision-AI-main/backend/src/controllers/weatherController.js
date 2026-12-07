import { z } from 'zod';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { sendSuccess } from '../utils/responseHelper.js';
import { getCurrentWeather } from '../services/weatherService.js';

export const weatherQuerySchema = z
  .object({
    city: z.string().trim().min(2).max(80).optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lon: z.coerce.number().min(-180).max(180).optional(),
  })
  .refine((q) => q.city || (q.lat !== undefined && q.lon !== undefined), {
    message: 'Provide either city, or both lat and lon',
  });

export const getWeather = asyncHandler(async (req, res) => {
  const { city, lat, lon } = req.validatedQuery;
  if (!city && (lat === undefined || lon === undefined)) {
    throw ApiError.badRequest('Provide either city, or both lat and lon');
  }
  const weather = await getCurrentWeather({ city, lat, lon });
  return sendSuccess(res, { data: { weather } });
});
