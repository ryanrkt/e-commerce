import pool from '../config/db.js';

export async function findAllProducts({ q, categorieId, enVedette, onlyActive = true } = {}) {
  let sql = `
    SELECT
      p.id,
      p.categorie_id,
      c.nom AS categorie_nom,
      p.reference,
      p.nom,
      p.description,
      p.prix,
      p.stock,
      p.image_url,
      p.en_vedette,
      p.actif,
      p.created_at
    FROM produits p
    INNER JOIN categories c ON c.id = p.categorie_id
    WHERE 1 = 1
  `;
  const params = [];

  if (onlyActive) {
    sql += ' AND p.actif = TRUE';
  }

  if (categorieId) {
    sql += ' AND p.categorie_id = ?';
    params.push(Number(categorieId));
  }

  if (enVedette === true || enVedette === 'true') {
    sql += ' AND p.en_vedette = TRUE';
  }

  if (q && q.trim()) {
    sql += ' AND (p.nom LIKE ? OR p.reference LIKE ? OR p.description LIKE ?)';
    const pattern = `%${q.trim()}%`;
    params.push(pattern, pattern, pattern);
  }

  sql += ' ORDER BY p.created_at DESC';

  const [rows] = await pool.query(sql, params);
  return rows;
}

export async function findProductById(id) {
  const [rows] = await pool.query(
    `SELECT
      p.id,
      p.categorie_id,
      c.nom AS categorie_nom,
      p.reference,
      p.nom,
      p.description,
      p.prix,
      p.stock,
      p.image_url,
      p.en_vedette,
      p.actif,
      p.created_at
     FROM produits p
     INNER JOIN categories c ON c.id = p.categorie_id
     WHERE p.id = ?`,
    [id]
  );
  return rows[0] || null;
}

export async function findProductByReference(reference) {
  const [rows] = await pool.query(
    'SELECT id, reference FROM produits WHERE LOWER(reference) = LOWER(?)',
    [reference.trim()]
  );
  return rows[0] || null;
}

export async function createProduct({
  categorie_id,
  reference,
  nom,
  description,
  prix,
  stock,
  image_url,
  en_vedette = false,
  actif = true,
}) {
  const [result] = await pool.query(
    `INSERT INTO produits
      (categorie_id, reference, nom, description, prix, stock, image_url, en_vedette, actif)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      Number(categorie_id),
      reference.trim(),
      nom.trim(),
      description || null,
      Number(prix),
      Number(stock),
      image_url || null,
      Boolean(en_vedette),
      Boolean(actif),
    ]
  );
  return findProductById(result.insertId);
}

export async function updateProductById(id, data) {
  await pool.query(
    `UPDATE produits
     SET categorie_id = ?,
         reference = ?,
         nom = ?,
         description = ?,
         prix = ?,
         stock = ?,
         image_url = ?,
         en_vedette = ?,
         actif = ?
     WHERE id = ?`,
    [
      Number(data.categorie_id),
      data.reference.trim(),
      data.nom.trim(),
      data.description || null,
      Number(data.prix),
      Number(data.stock),
      data.image_url || null,
      Boolean(data.en_vedette),
      Boolean(data.actif),
      id,
    ]
  );
  return findProductById(id);
}

export async function archiveProductById(id) {
  await pool.query('UPDATE produits SET actif = FALSE WHERE id = ?', [id]);
  return findProductById(id);
}