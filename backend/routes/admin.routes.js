// routes/admin.routes.js — Admin-only routes

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
    getDashboardStats, getAllUsers, getUserById, updateUser, deleteUser,
    getAllBookings, updateBookingStatus, blockSlot, exportBookings,
} = require('../controllers/admin.controller');

const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { apiLimiter } = require('../middleware/rateLimiter');

// All admin routes require auth + admin role
router.use(protect);
router.use(authorize('admin'));
router.use(apiLimiter);

// ── Dashboard ─────────────────────────────────────────────────────────────────
router.get('/stats', getDashboardStats);

// ── Users ─────────────────────────────────────────────────────────────────────
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// ── Bookings ──────────────────────────────────────────────────────────────────
router.get('/bookings', getAllBookings);
router.put('/bookings/:id', [
    body('status').isIn(['pending', 'approved', 'cancelled', 'completed']).withMessage('Invalid status'),
    validate,
], updateBookingStatus);

// ── Slots ─────────────────────────────────────────────────────────────────────
router.post('/slots/block', [
    body('date').isISO8601().withMessage('Valid date required'),
    validate,
], blockSlot);

// ── Export ─────────────────────────────────────────────────────────────────────
router.get('/export', exportBookings);

module.exports = router;
