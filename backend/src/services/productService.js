import {
  findAllProducts,
  findProductById,
  findProductByReference,
  createProduct,
  updateProductById,
  archiveProductById,
} from '../models/productModel.js';
import { findCategoryById } from '../models/categoryModel.js';

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function parseBoolean(val, fallback) {
  if (val === undefined) return fallback;
  if (typeof val === 'boolean') return val;
  return val === 'true' || val === '1' || val === 'on';
}

export async function getProducts(filters) {
  return findAllProducts(filters);
}

export async function getProductDetail(id) {
  const product = await findProductById(id);
  if (!product) {
    throw createHttpError(404, 'Produit introuvable.');
  }
  return product;
}

export async function addProduct(payload, file) {
  const { categorie_id, reference, nom, description, prix, stock } = payload;

  if (!categorie_id || !reference || !nom || prix === undefined) {
    throw createHttpError(
      400,
      'Catégorie, référence, nom et prix sont obligatoires.'
    );
  }

  const category = await findCategoryById(Number(categorie_id));
  if (!category) {
    throw createHttpError(404, 'La catégorie sélectionnée est introuvable.');
  }

  const numericPrix = Number(prix);
  const numericStock = stock !== undefined && stock !== '' ? Number(stock) : 0;

  if (Number.isNaN(numericPrix) || numericPrix < 0) {
    throw createHttpError(400, 'Le prix doit être un nombre positif.');
  }
  if (Number.isNaN(numericStock) || numericStock < 0) {
    throw createHttpError(400, 'Le stock doit être un entier positif ou nul.');
  }

  const existingRef = await findProductByReference(reference);
  if (existingRef) {
    throw createHttpError(409, 'Cette référence produit existe déjà.');
  }

  const imageUrl = file ? `/uploads/${file.filename}` : null;

  return createProduct({
    categorie_id: Number(categorie_id),
    reference,
    nom,
    description,
    prix: numericPrix,
    stock: numericStock,
    image_url: imageUrl,
    en_vedette: parseBoolean(payload.en_vedette, false),
    actif: parseBoolean(payload.actif, true),
  });
}

export async function editProduct(id, payload, file) {
  const current = await findProductById(id);
  if (!current) {
    throw createHttpError(404, 'Produit introuvable.');
  }

  const nextCategorieId =
    payload.categorie_id !== undefined ? Number(payload.categorie_id) : current.categorie_id;
  const category = await findCategoryById(nextCategorieId);
  if (!category) {
    throw createHttpError(404, 'Catégorie introuvable.');
  }

  const nextReference =
    payload.reference !== undefined ? payload.reference : current.reference;
  const duplicateRef = await findProductByReference(nextReference);
  if (duplicateRef && duplicateRef.id !== id) {
    throw createHttpError(409, 'Un autre produit utilise déjà cette référence.');
  }

  const nextNom = payload.nom !== undefined ? payload.nom : current.nom;
  if (!nextNom || !nextNom.trim()) {
    throw createHttpError(400, 'Le nom du produit est obligatoire.');
  }

  const nextPrix = payload.prix !== undefined ? Number(payload.prix) : Number(current.prix);
  const nextStock = payload.stock !== undefined ? Number(payload.stock) : Number(current.stock);

  if (Number.isNaN(nextPrix) || nextPrix < 0) {
    throw createHttpError(400, 'Prix invalide.');
  }
  if (Number.isNaN(nextStock) || nextStock < 0) {
    throw createHttpError(400, 'Stock invalide.');
  }

  const nextImageUrl = file ? `/uploads/${file.filename}` : current.image_url;

  return updateProductById(id, {
    categorie_id: nextCategorieId,
    reference: nextReference,
    nom: nextNom,
    description:
      payload.description !== undefined ? payload.description : current.description,
    prix: nextPrix,
    stock: nextStock,
    image_url: nextImageUrl,
    en_vedette: parseBoolean(payload.en_vedette, Boolean(current.en_vedette)),
    actif: parseBoolean(payload.actif, Boolean(current.actif)),
  });
}

export async function removeProduct(id) {
  const current = await findProductById(id);
  if (!current) {
    throw createHttpError(404, 'Produit introuvable.');
  }
  return archiveProductById(id);
}