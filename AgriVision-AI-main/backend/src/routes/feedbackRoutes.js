import { Router } from 'express';
import { getAllFeedback, getMyFeedback, submitFeedback } from '../controllers/feedbackController.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createFeedbackSchema, listFeedbackQuerySchema } from '../validators/feedbackValidator.js';

const router = Router();

router.use(protect);

router.post('/', validate({ body: createFeedbackSchema }), submitFeedback);
router.get('/my', validate({ query: listFeedbackQuerySchema }), getMyFeedback);
router.get('/', adminOnly, validate({ query: listFeedbackQuerySchema }), getAllFeedback);

export default router;
