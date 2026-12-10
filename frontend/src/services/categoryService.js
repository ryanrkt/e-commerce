import api from '../api/axios.js';

export const listCategoriesApi = (params) => api.get('/categories', { params });
export const createCategoryApi = (payload) => api.post('/categories', payload);
export const updateCategoryApi = (id, payload) => api.put(`/categories/${id}`, payload);
export const deleteCategoryApi = (id) => api.delete(`/categories/${id}`);