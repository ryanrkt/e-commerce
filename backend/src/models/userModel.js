import pool from '../config/db.js';

export async function findUserByEmail(email) {
  const [rows] = await pool.query(
    'SELECT id, nom, prenom, email, mot_de_passe, telephone, adresse, role, actif, created_at FROM utilisateurs WHERE email = ?',
    [email]
  );
  return rows[0] || null;
}

export async function findUserById(id) {
  const [rows] = await pool.query(
    'SELECT id, nom, prenom, email, telephone, adresse, role, actif, created_at FROM utilisateurs WHERE id = ?',
    [id]
  );
  return rows[0] || null;
}

export async function createUser({ nom, prenom, email, motDePasseHash, telephone, adresse, role = 'CLIENT' }) {
  const [result] = await pool.query(
    `INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, telephone, adresse, role)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [nom, prenom, email, motDePasseHash, telephone || null, adresse || null, role]
  );
  return findUserById(result.insertId);
}

export async function findAllUsers() {
  const [rows] = await pool.query(
    'SELECT id, nom, prenom, email, telephone, adresse, role, actif, created_at FROM utilisateurs ORDER BY created_at DESC'
  );
  return rows;
}

export async function updateUserRoleAndStatus(id, { role, actif }) {
  await pool.query(
    'UPDATE utilisateurs SET role = ?, actif = ? WHERE id = ?',
    [role, actif, id]
  );
  return findUserById(id);
}