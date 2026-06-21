import api from './api';
export const addPayment = (data) => api.post('/payments', data);
export const addBulkPayments = (data) => api.post('/payments/bulk', data);
export const getPayments = (params) => api.get('/payments', { params });
export const getMyFinance = () => api.get('/payments/finance/me');
export const getViewerFinance = (id) => api.get(`/payments/finance/${id}`);
