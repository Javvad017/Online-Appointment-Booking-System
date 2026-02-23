// routes/booking.routes.js — Booking routes

const express = require('express');
const { body, query } = require('express-validator');
const router = express.Router();

const {
    createBooking, getMyBookings, getBooking,
    cancelBooking, getAvailableSlots,
} = require('../controllers/booking.controller');

const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { apiLimiter } = require('../middleware/rateLimiter');

// All booking routes require authentication
router.use(protect);
router.use(apiLimiter);

const bookingRules = [
    body('date').isISO8601().withMessage('Valid date is required (YYYY-MM-DD format)'),
    body('time').matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Time must be in HH:MM format'),
    body('service')
        .notEmpty().withMessage('Service is required')
        .isIn([
            'General Consultation', 'Follow-up Visit', 'Specialist Consultation',
            'Diagnostic Test', 'Therapy Session', 'Wellness Check',
        ]).withMessage('Invalid service type'),
    body('notes').optional().isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters'),
];

const cancelRules = [
    body('reason').optional().isLength({ max: 300 }).withMessage('Reason cannot exceed 300 characters'),
];

// ── Routes ────────────────────────────────────────────────────────────────────

router.get('/slots', [
    query('date').isISO8601().withMessage('Valid date query param required'),
    validate,
], getAvailableSlots);

router.post('/', bookingRules, validate, createBooking);
router.get('/my', getMyBookings);
router.get('/:id', getBooking);
router.put('/:id', cancelRules, validate, cancelBooking);   // cancel
router.delete('/:id', cancelRules, validate, cancelBooking);   // alias

module.exports = router;
