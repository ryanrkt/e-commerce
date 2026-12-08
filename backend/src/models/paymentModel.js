export async function createPayment(
  conn,
  { commande_id, reference, mode_paiement, montant, statut = 'PAYE' }
) {
  const [result] = await conn.query(
    `INSERT INTO paiements (commande_id, reference, mode_paiement, montant, statut)
     VALUES (?, ?, ?, ?, ?)`,
    [commande_id, reference, mode_paiement, montant, statut]
  );
  return result.insertId;
}

export async function updatePaymentStatusByOrderId(conn, commandeId, statut) {
  await conn.query(
    'UPDATE paiements SET statut = ? WHERE commande_id = ?',
    [statut, commandeId]
  );
}