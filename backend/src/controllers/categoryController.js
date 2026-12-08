import {
  getCategories,
  addCategory,
  editCategory,
  removeCategory,
} from '../services/categoryService.js';

export async function listCategories(req, res, next) {
  try {
    const onlyActive = req.query.onlyActive === 'true';
    const categories = await getCategories({ onlyActive });
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
}

export async function createCategoryHandler(req, res, next) {
  try {
    const category = await addCategory(req.body);
    res.status(201).json({
      success: true,
      message: 'Catégorie créée avec succès.',
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCategoryHandler(req, res, next) {
  try {
    const id = Number(req.params.id);
    const category = await editCategory(id, req.body);
    res.json({
      success: true,
      message: 'Catégorie mise à jour.',
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCategoryHandler(req, res, next) {
  try {
    const id = Number(req.params.id);
    await removeCategory(id);
    res.json({
      success: true,
      message: 'Catégorie supprimée.',
    });
  } catch (error) {
    next(error);
  }
}