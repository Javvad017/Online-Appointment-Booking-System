// src/services/auth.service.js — Auth API calls

import api from './api';

const authService = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    logout: () => api.post('/auth/logout'),
    refresh: () => api.post('/auth/refresh'),

    verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
    forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
    resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),

    getProfile: () => api.get('/auth/profile'),
    updateProfile: (d) => api.put('/auth/profile', d),
    changePassword: (d) => api.put('/auth/change-password', d),
};

export default authService;
