import api from '../api/axios.js';

export const getDashboardApi = () => api.get('/dashboard');