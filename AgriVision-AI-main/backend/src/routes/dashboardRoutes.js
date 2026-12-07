import { Router } from 'express';
import { getAdminDashboard, getUserDashboard } from '../controllers/dashboardController.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/user', getUserDashboard);
router.get('/admin', adminOnly, getAdminDashboard);

export default router;
