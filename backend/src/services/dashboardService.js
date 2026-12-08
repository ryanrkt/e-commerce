import pool from '../config/db.js';

export async function getAdminDashboardData() {
  const [[kpiRow]] = await pool.query(`
    SELECT
      COALESCE(SUM(CASE WHEN c.statut != 'ANNULEE' AND p.statut = 'PAYE' THEN c.montant_total ELSE 0 END), 0) AS chiffre_affaires,
      COUNT(CASE WHEN c.statut != 'ANNULEE' THEN 1 END) AS total_commandes_valides,
      COUNT(*) AS total_commandes,
      COALESCE(AVG(CASE WHEN c.statut != 'ANNULEE' AND p.statut = 'PAYE' THEN c.montant_total END), 0) AS panier_moyen
    FROM commandes c
    LEFT JOIN paiements p ON p.commande_id = c.id
  `);

  const [[stockRow]] = await pool.query(`
    SELECT
      COUNT(*) AS total_produits,
      COUNT(CASE WHEN stock <= 5 AND actif = TRUE THEN 1 END) AS stock_bas
    FROM produits
  `);

  const [ventesParCategorie] = await pool.query(`
    SELECT
      cat.id AS categorie_id,
      cat.nom AS categorie_nom,
      COALESCE(SUM(lc.quantite * lc.prix_unitaire), 0) AS total_ventes,
      COALESCE(SUM(lc.quantite), 0) AS quantite_vendue
    FROM categories cat
    LEFT JOIN produits pr ON pr.categorie_id = cat.id
    LEFT JOIN lignes_commande lc ON lc.produit_id = pr.id
    LEFT JOIN commandes cmd ON cmd.id = lc.commande_id AND cmd.statut != 'ANNULEE'
    GROUP BY cat.id, cat.nom
    ORDER BY total_ventes DESC
  `);

  const [paiementsRecents] = await pool.query(`
    SELECT
      pa.id,
      pa.reference,
      pa.mode_paiement,
      pa.montant,
      pa.statut,
      pa.date_paiement,
      cmd.numero AS commande_numero,
      u.nom AS client_nom,
      u.prenom AS client_prenom
    FROM paiements pa
    INNER JOIN commandes cmd ON cmd.id = pa.commande_id
    INNER JOIN utilisateurs u ON u.id = cmd.utilisateur_id
    ORDER BY pa.date_paiement DESC
    LIMIT 10
  `);

  const [activitesRecentes] = await pool.query(`
    SELECT
      a.id,
      a.action,
      a.details,
      a.created_at,
      u.nom AS utilisateur_nom,
      u.prenom AS utilisateur_prenom,
      u.role AS utilisateur_role
    FROM activites a
    LEFT JOIN utilisateurs u ON u.id = a.utilisateur_id
    ORDER BY a.created_at DESC
    LIMIT 15
  `);

  return {
    kpis: {
      chiffre_affaires: Number(kpiRow.chiffre_affaires),
      total_commandes_valides: Number(kpiRow.total_commandes_valides),
      total_commandes: Number(kpiRow.total_commandes),
      panier_moyen: Number(Number(kpiRow.panier_moyen).toFixed(2)),
      total_produits: Number(stockRow.total_produits),
      stock_bas: Number(stockRow.stock_bas),
    },
    ventesParCategorie,
    paiementsRecents,
    activitesRecentes,
  };
}