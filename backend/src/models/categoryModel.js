import pool from '../config/db.js';

export async function findAllCategories({ onlyActive = false } = {}) {
  const sql = onlyActive
    ? 'SELECT id, nom, description, actif FROM categories WHERE actif = TRUE ORDER BY nom ASC'
    : 'SELECT id, nom, description, actif FROM categories ORDER BY nom ASC';
  const [rows] = await pool.query(sql);
  return rows;
}

export async function findCategoryById(id) {
  const [rows] = await pool.query(
    'SELECT id, nom, description, actif FROM categories WHERE id = ?',
    [id]
  );
  return rows[0] || null;
}

export async function findCategoryByName(nom) {
  const [rows] = await pool.query(
    'SELECT id, nom, description, actif FROM categories WHERE LOWER(nom) = LOWER(?)',
    [nom.trim()]
  );
  return rows[0] || null;
}

export async function createCategory({ nom, description, actif = true }) {
  const [result] = await pool.query(
    'INSERT INTO categories (nom, description, actif) VALUES (?, ?, ?)',
    [nom.trim(), description || null, Boolean(actif)]
  );
  return findCategoryById(result.insertId);
}

export async function updateCategoryById(id, { nom, description, actif }) {
  await pool.query(
    'UPDATE categories SET nom = ?, description = ?, actif = ? WHERE id = ?',
    [nom.trim(), description || null, Boolean(actif), id]
  );
  return findCategoryById(id);
}

export async function deleteCategoryById(id) {
  const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [id]);
  return result.affectedRows > 0;
}