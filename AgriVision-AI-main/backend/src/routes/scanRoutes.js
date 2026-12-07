import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  compareScans,
  deleteScan,
  getScanById,
  getScanHistory,
  predictScan,
} from '../controllers/scanController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadSingleImage } from '../middleware/uploadMiddleware.js';
import { validate, validateObjectId } from '../middleware/validateMiddleware.js';
import { historyQuerySchema, predictBodySchema } from '../validators/scanValidator.js';

const router = Router();

// Each Gemini call costs quota, so limit predictions per user (falls back to IP).
const predictLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.user ? String(req.user._id) : req.ip),
  message: { success: false, message: 'Too many scan requests. Please wait a minute and try again.' },
});

router.use(protect);

// Order matters: static paths must come before "/:id".
router.post('/predict', predictLimiter, uploadSingleImage, validate({ body: predictBodySchema }), predictScan);
router.get('/history', validate({ query: historyQuerySchema }), getScanHistory);
router.get('/compare/:id1/:id2', validateObjectId('id1', 'id2'), compareScans);

router.route('/:id')
  .get(validateObjectId('id'), getScanById)
  .delete(validateObjectId('id'), deleteScan);

export default router;
