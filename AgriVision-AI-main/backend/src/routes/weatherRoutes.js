import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { getWeather, weatherQuerySchema } from '../controllers/weatherController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';

const router = Router();

const weatherLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many weather requests. Please try again later.' },
});

// Protected so the server's weather API key cannot be used anonymously.
router.get('/', protect, weatherLimiter, validate({ query: weatherQuerySchema }), getWeather);

export default router;
