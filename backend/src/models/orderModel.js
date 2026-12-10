import pool from '../config/db.js';

export async function getProductForUpdate(conn, productId) {
  const [rows] = await conn.query(
    'SELECT id, reference, nom, prix, stock, actif FROM produits WHERE id = ? FOR UPDATE',
    [productId]
  );
  return rows[0] || null;
}

export async function decrementProductStock(conn, productId, quantity) {
  await conn.query(
    'UPDATE produits SET stock = stock - ? WHERE id = ?',
    [quantity, productId]
  );
}

export async function incrementProductStock(conn, productId, quantity) {
  await conn.query(
    'UPDATE produits SET stock = stock + ? WHERE id = ?',
    [quantity, productId]
  );
}

export async function createOrderHeader(
  conn,
  { numero, utilisateur_id, adresse_livraison, statut = 'CONFIRME', montant_total }
) {
  const [result] = await conn.query(
    `INSERT INTO commandes (numero, utilisateur_id, adresse_livraison, statut, montant_total)
     VALUES (?, ?, ?, ?, ?)`,
    [numero, utilisateur_id, adresse_livraison, statut, montant_total]
  );
  return result.insertId;
}

export async function createOrderLine(
  conn,
  { commande_id, produit_id, quantite, prix_unitaire }
) {
  await conn.query(
    `INSERT INTO lignes_commande (commande_id, produit_id, quantite, prix_unitaire)
     VALUES (?, ?, ?, ?)`,
    [commande_id, produit_id, quantite, prix_unitaire]
  );
}

export async function findOrderById(id, connOrPool = pool) {
  const [orders] = await connOrPool.query(
    `SELECT
      c.id,
      c.numero,
      c.utilisateur_id,
      u.nom AS client_nom,
      u.prenom AS client_prenom,
      u.email AS client_email,
      c.adresse_livraison,
      c.statut,
      c.montant_total,
      c.created_at,
      p.reference AS paiement_reference,
      p.mode_paiement,
      p.statut AS paiement_statut,
      p.date_paiement
     FROM commandes c
     INNER JOIN utilisateurs u ON u.id = c.utilisateur_id
     LEFT JOIN paiements p ON p.commande_id = c.id
     WHERE c.id = ?`,
    [id]
  );

  if (!orders[0]) return null;

  const [lines] = await connOrPool.query(
    `SELECT
      lc.id,
      lc.produit_id,
      pr.reference AS produit_reference,
      pr.nom AS produit_nom,
      pr.image_url,
      lc.quantite,
      lc.prix_unitaire,
      (lc.quantite * lc.prix_unitaire) AS sous_total
     FROM lignes_commande lc
     INNER JOIN produits pr ON pr.id = lc.produit_id
     WHERE lc.commande_id = ?`,
    [id]
  );

  return {
    ...orders[0],
    lignes: lines,
  };
}

export async function findOrdersByUserId(userId) {
  const [rows] = await pool.query(
    `SELECT
      c.id,
      c.numero,
      c.adresse_livraison,
      c.statut,
      c.montant_total,
      c.created_at,
      p.reference AS paiement_reference,
      p.mode_paiement,
      p.statut AS paiement_statut
     FROM commandes c
     LEFT JOIN paiements p ON p.commande_id = c.id
     WHERE c.utilisateur_id = ?
     ORDER BY c.created_at DESC`,
    [userId]
  );
  return rows;
}

export async function findAllOrders({ statut, q } = {}) {
  let sql = `
    SELECT
      c.id,
      c.numero,
      c.utilisateur_id,
      u.nom AS client_nom,
      u.prenom AS client_prenom,
      u.email AS client_email,
      c.adresse_livraison,
      c.statut,
      c.montant_total,
      c.created_at,
      p.reference AS paiement_reference,
      p.mode_paiement,
      p.statut AS paiement_statut
    FROM commandes c
    INNER JOIN utilisateurs u ON u.id = c.utilisateur_id
    LEFT JOIN paiements p ON p.commande_id = c.id
    WHERE 1 = 1
  `;
  const params = [];

  if (statut) {
    sql += ' AND c.statut = ?';
    params.push(statut);
  }

  if (q && q.trim()) {
    sql += ' AND (c.numero LIKE ? OR u.nom LIKE ? OR u.prenom LIKE ? OR u.email LIKE ?)';
    const pattern = `%${q.trim()}%`;
    params.push(pattern, pattern, pattern, pattern);
  }

  sql += ' ORDER BY c.created_at DESC';

  const [rows] = await pool.query(sql, params);
  return rows;
}

export async function updateOrderStatus(conn, orderId, statut) {
  await conn.query('UPDATE commandes SET statut = ? WHERE id = ?', [statut, orderId]);
}
