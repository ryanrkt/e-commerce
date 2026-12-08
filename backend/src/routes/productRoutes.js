import { Router } from 'express';
import {
  listProducts,
  getProductHandler,
  createProductHandler,
  updateProductHandler,
  deleteProductHandler,
} from '../controllers/productController.js';
import { verifyToken, isAdmin } from '../middlewares/authMiddleware.js';
import { uploadProductImage } from '../middlewares/uploadMiddleware.js';

const router = Router();

router.get('/', listProducts);
router.get('/:id', getProductHandler);

router.post(
  '/',
  verifyToken,
  isAdmin,
  uploadProductImage.single('image'),
  createProductHandler
);

router.put(
  '/:id',
  verifyToken,
  isAdmin,
  uploadProductImage.single('image'),
  updateProductHandler
);

router.delete('/:id', verifyToken, isAdmin, deleteProductHandler);

export default router;