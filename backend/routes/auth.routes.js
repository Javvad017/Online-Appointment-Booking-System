// routes/auth.routes.js — Authentication routes with validation

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
    register, login, logout, refreshToken,
    verifyEmail, forgotPassword, resetPassword,
    getProfile, updateProfile, changePassword,
} = require('../controllers/auth.controller');

const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { authLimiter, resetPasswordLimiter } = require('../middleware/rateLimiter');

// ── Validation rule sets ───────────────────────────────────────────────────────

const registerRules = [
    body('name').trim().notEmpty().withMessage('Name is required')
        .isLength({ max: 80 }).withMessage('Name cannot exceed 80 characters'),
    body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
        .withMessage('Password must include uppercase, lowercase, number, and special character'),
    body('phone').optional().isMobilePhone().withMessage('Invalid phone number'),
];

const loginRules = [
    body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
];

const forgotPasswordRules = [
    body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
];

const resetPasswordRules = [
    body('password')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
        .withMessage('Password must include uppercase, lowercase, number, and special character'),
];

const changePasswordRules = [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
        .withMessage('Password must include uppercase, lowercase, number, and special character'),
];

// ── Routes ────────────────────────────────────────────────────────────────────

router.post('/register', authLimiter, registerRules, validate, register);
router.post('/login', authLimiter, loginRules, validate, login);
router.post('/logout', protect, logout);
router.post('/refresh', refreshToken);
router.get('/verify-email/:token', verifyEmail);

router.post('/forgot-password', resetPasswordLimiter, forgotPasswordRules, validate, forgotPassword);
router.post('/reset-password/:token', resetPasswordLimiter, resetPasswordRules, validate, resetPassword);

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePasswordRules, validate, changePassword);

module.exports = router;
