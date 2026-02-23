// src/services/booking.service.js — Booking API calls

import api from './api';

const bookingService = {
    getAvailableSlots: (date) => api.get(`/book/slots?date=${date}`),
    createBooking: (data) => api.post('/book', data),
    getMyBookings: (params) => api.get('/book/my', { params }),
    getBooking: (id) => api.get(`/book/${id}`),
    cancelBooking: (id, reason) => api.put(`/book/${id}`, { reason }),
};

export default bookingService;
