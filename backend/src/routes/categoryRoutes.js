import { Router } from 'express';
import {
  listCategories,
  createCategoryHandler,
  updateCategoryHandler,
  deleteCategoryHandler,
} from '../controllers/categoryController.js';
import { verifyToken, isAdmin } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', listCategories);
router.post('/', verifyToken, isAdmin, createCategoryHandler);
router.put('/:id', verifyToken, isAdmin, updateCategoryHandler);
router.delete('/:id', verifyToken, isAdmin, deleteCategoryHandler);

export default router;