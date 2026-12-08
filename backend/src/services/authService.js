import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {
  findUserByEmail,
  findUserById,
  createUser,
  findAllUsers,
  updateUserRoleAndStatus,
} from '../models/userModel.js';

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
}

export async function registerUser(payload) {
  const { nom, prenom, email, mot_de_passe, telephone, adresse } = payload;

  if (!nom || !prenom || !email || !mot_de_passe) {
    throw createHttpError(400, 'Nom, prénom, e-mail et mot de passe sont obligatoires.');
  }

  if (mot_de_passe.length < 6) {
    throw createHttpError(400, 'Le mot de passe doit contenir au moins 6 caractères.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await findUserByEmail(normalizedEmail);
  if (existing) {
    throw createHttpError(409, 'Un compte existe déjà avec cette adresse e-mail.');
  }

  const motDePasseHash = await bcrypt.hash(mot_de_passe, 10);

  // Rôle forcé à CLIENT lors de l'inscription publique
  const user = await createUser({
    nom: nom.trim(),
    prenom: prenom.trim(),
    email: normalizedEmail,
    motDePasseHash,
    telephone,
    adresse,
    role: 'CLIENT',
  });

  const token = generateToken(user);
  return { user, token };
}

export async function loginUser({ email, mot_de_passe }) {
  if (!email || !mot_de_passe) {
    throw createHttpError(400, 'E-mail et mot de passe sont obligatoires.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await findUserByEmail(normalizedEmail);

  if (!user) {
    throw createHttpError(401, 'Identifiants invalides.');
  }

  if (!user.actif) {
    throw createHttpError(403, 'Ce compte est désactivé.');
  }

  const isMatch = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
  if (!isMatch) {
    throw createHttpError(401, 'Identifiants invalides.');
  }

  const { mot_de_passe: _, ...safeUser } = user;
  const token = generateToken(safeUser);
  return { user: safeUser, token };
}

export async function getCurrentUser(userId) {
  const user = await findUserById(userId);
  if (!user) {
    throw createHttpError(404, 'Utilisateur introuvable.');
  }
  return user;
}

export async function listUsersForAdmin() {
  return findAllUsers();
}

export async function updateUserByAdmin(targetId, { role, actif }) {
  const targetUser = await findUserById(targetId);
  if (!targetUser) {
    throw createHttpError(404, 'Utilisateur introuvable.');
  }

  const nextRole = role && ['CLIENT', 'ADMIN'].includes(role) ? role : targetUser.role;
  const nextActif = typeof actif === 'boolean' ? actif : Boolean(targetUser.actif);

  return updateUserRoleAndStatus(targetId, { role: nextRole, actif: nextActif });
}