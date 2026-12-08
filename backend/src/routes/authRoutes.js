import { Router } from 'express';
import {
  register,
  login,
  me,
  getUsers,
  patchUser,
} from '../controllers/authController.js';
import { verifyToken, isAdmin } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', verifyToken, me);

// Gestion des utilisateurs et rôles (ADMIN uniquement)
router.get('/users', verifyToken, isAdmin, getUsers);
router.patch('/users/:id', verifyToken, isAdmin, patchUser);

export default router;