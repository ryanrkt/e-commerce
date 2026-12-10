import api from '../api/axios.js';

export const registerApi = (payload) => api.post('/auth/register', payload);
export const loginApi = (payload) => api.post('/auth/login', payload);
export const meApi = () => api.get('/auth/me');
export const listUsersApi = () => api.get('/auth/users');
export const patchUserApi = (id, payload) => api.patch(`/auth/users/${id}`, payload);