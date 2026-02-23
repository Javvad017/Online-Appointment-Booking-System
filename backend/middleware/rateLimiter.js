// middleware/rateLimiter.js — Express rate limiting configuration

const rateLimit = require('express-rate-limit');

// ─── Auth Rate Limiter: Strict — for login/register ──────────────────────────
exports.authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,   // 15 minutes window
    max: 10,                     // Max 10 attempts per window
    message: {
        success: false,
        message: 'Too many requests from this IP. Please try again after 15 minutes.',
    },
    standardHeaders: true,       // Return rate limit info in RateLimit-* headers
    legacyHeaders: false,
    skipSuccessfulRequests: true, // Only count failed requests toward limit
});

// ─── Password Reset Limiter: Very strict ─────────────────────────────────────
exports.resetPasswordLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,   // 1 hour
    max: 5,
    message: {
        success: false,
        message: 'Too many password reset attempts. Please try again after 1 hour.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// ─── General API Limiter: Applied globally ────────────────────────────────────
exports.apiLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,   // 10 minutes
    max: 200,                    // 200 requests per IP per 10 minutes
    message: {
        success: false,
        message: 'Too many requests. Slow down.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});
