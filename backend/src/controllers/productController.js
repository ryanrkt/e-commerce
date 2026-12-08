import {
  getProducts,
  getProductDetail,
  addProduct,
  editProduct,
  removeProduct,
} from '../services/productService.js';

export async function listProducts(req, res, next) {
  try {
    const onlyActive = req.query.includeInactive === 'true' ? false : true;
    const products = await getProducts({
      q: req.query.q,
      categorieId: req.query.categorie_id,
      enVedette: req.query.en_vedette,
      onlyActive,
    });
    res.json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
}

export async function getProductHandler(req, res, next) {
  try {
    const id = Number(req.params.id);
    const product = await getProductDetail(id);
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function createProductHandler(req, res, next) {
  try {
    const product = await addProduct(req.body, req.file);
    res.status(201).json({
      success: true,
      message: 'Produit créé avec succès.',
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProductHandler(req, res, next) {
  try {
    const id = Number(req.params.id);
    const product = await editProduct(id, req.body, req.file);
    res.json({
      success: true,
      message: 'Produit mis à jour.',
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteProductHandler(req, res, next) {
  try {
    const id = Number(req.params.id);
    const archived = await removeProduct(id);
    res.json({
      success: true,
      message: 'Produit archivé (désactivé).',
      data: archived,
    });
  } catch (error) {
    next(error);
  }
}