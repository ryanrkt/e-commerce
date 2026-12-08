import {
  confirmAndPayOrder,
  getUserOrders,
  getAllOrdersForAdmin,
  getOrderDetails,
  changeOrderStatusByAdmin,
} from '../services/orderService.js';

export async function createOrderHandler(req, res, next) {
  try {
    const order = await confirmAndPayOrder(req.user.id, req.body);
    res.status(201).json({
      success: true,
      message: 'Commande confirmée et payée avec succès.',
      data: order,
    });
  } catch (error) {
    next(error);
  }
}

export async function myOrdersHandler(req, res, next) {
  try {
    const orders = await getUserOrders(req.user.id);
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
}

export async function listAllOrdersHandler(req, res, next) {
  try {
    const orders = await getAllOrdersForAdmin({
      statut: req.query.statut,
      q: req.query.q,
    });
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
}

export async function getOrderDetailHandler(req, res, next) {
  try {
    const id = Number(req.params.id);
    const order = await getOrderDetails(id, req.user);
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatusHandler(req, res, next) {
  try {
    const id = Number(req.params.id);
    const updated = await changeOrderStatusByAdmin(id, req.body.statut, req.user.id);
    res.json({
      success: true,
      message: 'Statut de la commande mis à jour.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}