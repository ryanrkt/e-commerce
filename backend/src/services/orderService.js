import pool from '../config/db.js';
import {
  getProductForUpdate,
  decrementProductStock,
  incrementProductStock,
  createOrderHeader,
  createOrderLine,
  findOrderById,
  findOrdersByUserId,
  findAllOrders,
  updateOrderStatus,
} from '../models/orderModel.js';
import { createPayment, updatePaymentStatusByOrderId } from '../models/paymentModel.js';
import { logActivity } from '../models/activityModel.js';

const VALID_PAYMENT_MODES = ['CARTE', 'MOBILE_MONEY', 'VIREMENT', 'LIVRAISON'];
const VALID_ORDER_STATUSES = ['EN_ATTENTE', 'CONFRIME', 'ANNULEE'];

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function generateReference(prefix) {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${new Date().getFullYear()}-${timestamp}${random}`;
}

export async function confirmAndPayOrder(userId, payload) {
  const { adresse_livraison, mode_paiement = 'CARTE', items } = payload;

  if (!adresse_livraison || !adresse_livraison.trim()) {
    throw createHttpError(400, "L'adresse de livraison est obligatoire.");
  }

  if (!VALID_PAYMENT_MODES.includes(mode_paiement)) {
    throw createHttpError(400, 'Mode de paiement invalide.');
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw createHttpError(400, 'Votre panier est vide.');
  }

  const mergedMap = new Map();
  for (const item of items) {
    const productId = Number(item.produit_id);
    const qty = Number(item.quantite);
    if (!productId || Number.isNaN(qty) || qty <= 0) {
      throw createHttpError(400, 'Produit ou quantité invalide dans le panier.');
    }
    mergedMap.set(productId, (mergedMap.get(productId) || 0) + qty);
  }

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    let montantTotal = 0;
    const verifiedItems = [];

    for (const [productId, quantite] of mergedMap.entries()) {
      const product = await getProductForUpdate(conn, productId);

      if (!product || !product.actif) {
        throw createHttpError(404, `Produit #${productId} indisponible.`);
      }

      if (product.stock < quantite) {
        throw createHttpError(
          409,
          `Stock insuffisant pour "${product.nom}" (disponible : ${product.stock}, demandé : ${quantite}).`
        );
      }

      const prixUnitaire = Number(product.prix);
      montantTotal += prixUnitaire * quantite;
      verifiedItems.push({
        produit_id: product.id,
        nom: product.nom,
        quantite,
        prix_unitaire: prixUnitaire,
      });
    }

    montantTotal = Number(montantTotal.toFixed(2));
    const numeroCommande = generateReference('CMD');

    const orderId = await createOrderHeader(conn, {
      numero: numeroCommande,
      utilisateur_id: userId,
      adresse_livraison: adresse_livraison.trim(),
      statut: 'CONFRIME',
      montant_total: montantTotal,
    });

    for (const line of verifiedItems) {
      await createOrderLine(conn, {
        commande_id: orderId,
        produit_id: line.produit_id,
        quantite: line.quantite,
        prix_unitaire: line.prix_unitaire,
      });

      await decrementProductStock(conn, line.produit_id, line.quantite);
    }

    const refPaiement = generateReference('PAY');
    await createPayment(conn, {
      commande_id: orderId,
      reference: refPaiement,
      mode_paiement,
      montant: montantTotal,
      statut: 'PAYE',
    });

    await logActivity(conn, {
      utilisateur_id: userId,
      action: 'COMMANDE_PAYEE',
      details: `Commande ${numeroCommande} confirmée et payée (${montantTotal.toFixed(2)} via ${mode_paiement})`,
    });

    await conn.commit();
    return findOrderById(orderId);
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export async function getUserOrders(userId) {
  return findOrdersByUserId(userId);
}

export async function getAllOrdersForAdmin(filters) {
  return findAllOrders(filters);
}

export async function getOrderDetails(orderId, requester) {
  const order = await findOrderById(orderId);
  if (!order) {
    throw createHttpError(404, 'Commande introuvable.');
  }

  if (requester.role !== 'ADMIN' && order.utilisateur_id !== requester.id) {
    throw createHttpError(403, 'Accès refusé à cette commande.');
  }

  return order;
}

export async function changeOrderStatusByAdmin(orderId, newStatus, adminId) {
  if (!VALID_ORDER_STATUSES.includes(newStatus)) {
    throw createHttpError(400, 'Statut invalide (EN_ATTENTE, CONFRIME, ANNULEE).');
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const order = await findOrderById(orderId, conn);
    if (!order) {
      throw createHttpError(404, 'Commande introuvable.');
    }

    if (order.statut === newStatus) {
      await conn.commit();
      return order;
    }

    if (newStatus === 'ANNULEE' && order.statut !== 'ANNULEE') {
      for (const line of order.lignes) {
        await incrementProductStock(conn, line.produit_id, line.quantite);
      }
      await updatePaymentStatusByOrderId(conn, orderId, 'ECHOUE');
    }

    await updateOrderStatus(conn, orderId, newStatus);

    await logActivity(conn, {
      utilisateur_id: adminId,
      action: 'MAJ_STATUT_COMMANDE',
      details: `Commande ${order.numero} : ${order.statut} -> ${newStatus}`,
    });

    await conn.commit();
    return findOrderById(orderId);
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}