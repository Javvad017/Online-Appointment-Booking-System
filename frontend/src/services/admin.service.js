// src/services/admin.service.js — Admin API calls

import api from './api';

const adminService = {
    getStats: () => api.get('/admin/stats'),
    getUsers: (params) => api.get('/admin/users', { params }),
    getUserById: (id) => api.get(`/admin/users/${id}`),
    updateUser: (id, d) => api.put(`/admin/users/${id}`, d),
    deleteUser: (id) => api.delete(`/admin/users/${id}`),
    getBookings: (params) => api.get('/admin/bookings', { params }),
    updateStatus: (id, d) => api.put(`/admin/bookings/${id}`, d),
    blockSlot: (data) => api.post('/admin/slots/block', data),
    exportBookings: (params) => api.get('/admin/export', { params }),
};

export default adminService;
