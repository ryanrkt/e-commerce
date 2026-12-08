import {
  registerUser,
  loginUser,
  getCurrentUser,
  listUsersForAdmin,
  updateUserByAdmin,
} from '../services/authService.js';

export async function register(req, res, next) {
  try {
    const result = await registerUser(req.body);
    res.status(201).json({
      success: true,
      message: 'Inscription réussie.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const result = await loginUser(req.body);
    res.json({
      success: true,
      message: 'Connexion réussie.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res, next) {
  try {
    const user = await getCurrentUser(req.user.id);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}

export async function getUsers(req, res, next) {
  try {
    const users = await listUsersForAdmin();
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
}

export async function patchUser(req, res, next) {
  try {
    const userId = Number(req.params.id);
    const updated = await updateUserByAdmin(userId, req.body);
    res.json({
      success: true,
      message: 'Utilisateur mis à jour.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}