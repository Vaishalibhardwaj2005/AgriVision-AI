import { Router } from 'express';
import { createFarm, deleteFarm, getFarm, listFarms, updateFarm } from '../controllers/farmController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate, validateObjectId } from '../middleware/validateMiddleware.js';
import { createFarmSchema, listFarmsQuerySchema, updateFarmSchema } from '../validators/farmValidator.js';

const router = Router();

router.use(protect);

router.route('/')
  .post(validate({ body: createFarmSchema }), createFarm)
  .get(validate({ query: listFarmsQuerySchema }), listFarms);

router.route('/:id')
  .get(validateObjectId('id'), getFarm)
  .put(validateObjectId('id'), validate({ body: updateFarmSchema }), updateFarm)
  .delete(validateObjectId('id'), deleteFarm);

export default router;
