import api from '../api/axios.js';

export const createOrderApi = (payload) => api.post('/commandes', payload);
export const myOrdersApi = () => api.get('/commandes/mes-commandes');
export const listOrdersApi = (params) => api.get('/commandes', { params });
export const getOrderApi = (id) => api.get(`/commandes/${id}`);
export const updateOrderStatusApi = (id, statut) =>
  api.patch(`/commandes/${id}/statut`, { statut });