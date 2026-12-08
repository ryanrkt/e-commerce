// backend/src/routes/orderRoutes.js
import { Router } from 'express';
import {
  createOrderHandler,
  myOrdersHandler,
  listAllOrdersHandler,
  getOrderDetailHandler,
  updateOrderStatusHandler,
} from '../controllers/orderController.js';
import { verifyToken, isAdmin } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/', verifyToken, createOrderHandler);
router.get('/mes-commandes', verifyToken, myOrdersHandler);
router.get('/', verifyToken, isAdmin, listAllOrdersHandler);
router.patch('/:id/statut', verifyToken, isAdmin, updateOrderStatusHandler);
router.get('/:id', verifyToken, getOrderDetailHandler);

export default router;