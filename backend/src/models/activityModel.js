import pool from '../config/db.js';

export async function logActivity(connOrPool, { utilisateur_id = null, action, details }) {
  const executor = connOrPool || pool;
  await executor.query(
    'INSERT INTO activites (utilisateur_id, action, details) VALUES (?, ?, ?)',
    [utilisateur_id, action, details]
  );
}