import { Router } from 'express';
import {
  createAdvisory,
  deleteAdvisory,
  getAdvisory,
  listAdvisories,
  updateAdvisory,
} from '../controllers/advisoryController.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate, validateObjectId } from '../middleware/validateMiddleware.js';
import {
  createAdvisorySchema,
  listAdvisoryQuerySchema,
  updateAdvisorySchema,
} from '../validators/advisoryValidator.js';

const router = Router();

router.use(protect);

router.route('/')
  .get(validate({ query: listAdvisoryQuerySchema }), listAdvisories)
  .post(adminOnly, validate({ body: createAdvisorySchema }), createAdvisory);

router.route('/:id')
  .get(validateObjectId('id'), getAdvisory)
  .put(adminOnly, validateObjectId('id'), validate({ body: updateAdvisorySchema }), updateAdvisory)
  .delete(adminOnly, validateObjectId('id'), deleteAdvisory);

export default router;
