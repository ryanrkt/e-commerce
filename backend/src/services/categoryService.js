import {
  findAllCategories,
  findCategoryById,
  findCategoryByName,
  createCategory,
  updateCategoryById,
  deleteCategoryById,
} from '../models/categoryModel.js';

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export async function getCategories({ onlyActive = false } = {}) {
  return findAllCategories({ onlyActive });
}

export async function addCategory(payload) {
  const { nom, description, actif = true } = payload;
  if (!nom || !nom.trim()) {
    throw createHttpError(400, 'Le nom de la catégorie est obligatoire.');
  }

  const existing = await findCategoryByName(nom);
  if (existing) {
    throw createHttpError(409, 'Cette catégorie existe déjà.');
  }

  return createCategory({ nom, description, actif });
}

export async function editCategory(id, payload) {
  const current = await findCategoryById(id);
  if (!current) {
    throw createHttpError(404, 'Catégorie introuvable.');
  }

  const nom = payload.nom !== undefined ? payload.nom : current.nom;
  if (!nom || !nom.trim()) {
    throw createHttpError(400, 'Le nom de la catégorie ne peut pas être vide.');
  }

  const duplicate = await findCategoryByName(nom);
  if (duplicate && duplicate.id !== id) {
    throw createHttpError(409, 'Une autre catégorie porte déjà ce nom.');
  }

  const description = payload.description !== undefined ? payload.description : current.description;
  const actif = payload.actif !== undefined ? payload.actif : current.actif;

  return updateCategoryById(id, { nom, description, actif });
}

export async function removeCategory(id) {
  const current = await findCategoryById(id);
  if (!current) {
    throw createHttpError(404, 'Catégorie introuvable.');
  }

  try {
    await deleteCategoryById(id);
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      throw createHttpError(
        409,
        'Impossible de supprimer cette catégorie car des produits y sont rattachés.'
      );
    }
    throw error;
  }
}