// middleware/auth.js — JWT verification + role-based access control

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ─── Protect: Verify access token ────────────────────────────────────────────
exports.protect = async (req, res, next) => {
    let token;

    // 1. Try Authorization header (Bearer token)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }
    // 2. Fallback to httpOnly cookie
    else if (req.cookies && req.cookies.accessToken) {
        token = req.cookies.accessToken;
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access denied. No token provided.',
        });
    }

    try {
        // Verify token signature and expiry
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

        // Fetch fresh user from DB (catches deactivated/deleted accounts)
        const user = await User.findById(decoded.id).select('-password');
        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Account not found or has been deactivated.',
            });
        }

        req.user = user; // Attach user to request object
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Access token expired. Please refresh.',
                code: 'TOKEN_EXPIRED',
            });
        }
        return res.status(401).json({
            success: false,
            message: 'Invalid token.',
        });
    }
};

// ─── Authorize: Role-based access control (RBAC) ─────────────────────────────
// Usage: authorize('admin') or authorize('admin', 'manager')
exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Role '${req.user.role}' is not authorized to access this resource.`,
            });
        }
        next();
    };
};
