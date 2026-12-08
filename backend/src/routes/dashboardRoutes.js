import { Router } from 'express';
import { getDashboardHandler } from '../controllers/dashboardController.js';
import { verifyToken, isAdmin } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', verifyToken, isAdmin, getDashboardHandler);

export default router;