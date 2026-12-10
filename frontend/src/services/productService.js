import api from '../api/axios.js';

export const listProductsApi = (params) => api.get('/produits', { params });
export const getProductApi = (id) => api.get(`/produits/${id}`);
export const createProductApi = (formData) =>
  api.post('/produits', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const updateProductApi = (id, formData) =>
  api.put(`/produits/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteProductApi = (id) => api.delete(`/produits/${id}`);