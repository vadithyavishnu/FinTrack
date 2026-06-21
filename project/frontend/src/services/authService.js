import api from './api';
export const login = (data) => api.post('/auth/login', data);
export const refreshToken = () => api.post('/auth/refresh');
export const logout = () => api.post('/auth/logout');
export const getMe = () => api.get('/auth/me');
export const changePassword = (data) => api.put('/auth/change-password', data);
