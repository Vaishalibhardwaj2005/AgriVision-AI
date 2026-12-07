import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { getMe, login, register, updateProfile } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { loginSchema, registerSchema, updateProfileSchema } from '../validators/authValidator.js';

const router = Router();

// Slows down password guessing and mass sign-ups.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again in 15 minutes.' },
});

router.post('/register', authLimiter, validate({ body: registerSchema }), register);
router.post('/login', authLimiter, validate({ body: loginSchema }), login);
router.get('/me', protect, getMe);
router.put('/profile', protect, validate({ body: updateProfileSchema }), updateProfile);

export default router;
