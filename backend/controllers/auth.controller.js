// controllers/auth.controller.js — Authentication logic

const crypto = require('crypto');
const User = require('../models/User');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { sendTokens, clearTokenCookies } = require('../utils/tokenHelpers');
const {
    sendVerificationEmail,
    sendPasswordResetEmail,
} = require('../utils/sendEmail');
const jwt = require('jsonwebtoken');

// ─── POST /api/auth/register ──────────────────────────────────────────────────
exports.register = asyncHandler(async (req, res, next) => {
    const { name, email, password, phone } = req.body;

    // Check if email already exists
    const existing = await User.findOne({ email });
    if (existing) {
        return next(new AppError('Email already registered.', 409));
    }

    // Create user (password hashed by pre-save hook)
    const user = await User.create({ name, email, password, phone });

    // Generate email verification token
    const rawToken = user.getEmailVerificationToken();
    await user.save({ validateBeforeSave: false });

    // Fire verification email (non-blocking — don't fail registration if email fails)
    try {
        await sendVerificationEmail(user, rawToken);
    } catch (emailErr) {
        console.error('Email send failed:', emailErr.message);
        // Reset tokens so user can request again
        user.emailVerificationToken = undefined;
        user.emailVerificationExpire = undefined;
        await user.save({ validateBeforeSave: false });
    }

    res.status(201).json({
        success: true,
        message: 'Registration successful. Please check your email to verify your account.',
    });
});

// ─── GET /api/auth/verify-email/:token ────────────────────────────────────────
exports.verifyEmail = asyncHandler(async (req, res, next) => {
    // Hash the raw token from URL to match DB
    const hashed = crypto
        .createHash('sha256')
        .update(req.params.token)
        .digest('hex');

    const user = await User.findOne({
        emailVerificationToken: hashed,
        emailVerificationExpire: { $gt: Date.now() },
    });

    if (!user) {
        return next(new AppError('Verification link is invalid or has expired.', 400));
    }

    user.isVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpire = undefined;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, message: 'Email verified successfully. You can now log in.' });
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
exports.login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;

    // Fetch user with password (normally excluded)
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
        // Generic message — don't reveal which field is wrong
        return next(new AppError('Invalid email or password.', 401));
    }

    if (!user.isActive) {
        return next(new AppError('Your account has been deactivated. Contact support.', 403));
    }

    if (!user.isVerified) {
        return next(new AppError('Please verify your email before logging in.', 403));
    }

    // Store refresh token hash in DB for server-side invalidation
    const refreshToken = user.getRefreshToken();
    user.refreshToken = crypto.createHash('sha256').update(refreshToken).digest('hex');
    await user.save({ validateBeforeSave: false });

    sendTokens(res, user, 200);
});

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
exports.logout = asyncHandler(async (req, res, next) => {
    // Invalidate refresh token in DB
    await User.findByIdAndUpdate(req.user.id, { refreshToken: null });
    clearTokenCookies(res);
    res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

// ─── POST /api/auth/refresh ───────────────────────────────────────────────────
exports.refreshToken = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) return next(new AppError('No refresh token provided.', 401));

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch {
        return next(new AppError('Invalid or expired refresh token.', 401));
    }

    // Compare hashed token with DB
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({ _id: decoded.id, refreshToken: hashedToken });
    if (!user) return next(new AppError('Refresh token has been invalidated.', 401));

    // Issue new access token only (sliding refresh handled client-side)
    const accessToken = user.getAccessToken();

    res
        .cookie('accessToken', accessToken, {
            httpOnly: true,
            sameSite: 'strict',
            secure: process.env.NODE_ENV === 'production',
            maxAge: 15 * 60 * 1000,
        })
        .status(200)
        .json({ success: true, accessToken });
});

// ─── POST /api/auth/forgot-password ──────────────────────────────────────────
exports.forgotPassword = asyncHandler(async (req, res, next) => {
    const user = await User.findOne({ email: req.body.email });

    // ALWAYS return 200 — prevents email enumeration
    if (!user) {
        return res.status(200).json({
            success: true,
            message: 'If that email exists, a reset link has been sent.',
        });
    }

    const rawToken = user.getPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    try {
        await sendPasswordResetEmail(user, rawToken);
    } catch (err) {
        user.passwordResetToken = undefined;
        user.passwordResetExpire = undefined;
        await user.save({ validateBeforeSave: false });
        return next(new AppError('Failed to send reset email. Try again later.', 500));
    }

    res.status(200).json({
        success: true,
        message: 'If that email exists, a reset link has been sent.',
    });
});

// ─── POST /api/auth/reset-password/:token ────────────────────────────────────
exports.resetPassword = asyncHandler(async (req, res, next) => {
    const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const user = await User.findOne({
        passwordResetToken: hashed,
        passwordResetExpire: { $gt: Date.now() },
    });

    if (!user) {
        return next(new AppError('Password reset link is invalid or has expired.', 400));
    }

    user.password = req.body.password;
    user.passwordResetToken = undefined;
    user.passwordResetExpire = undefined;
    user.refreshToken = undefined; // Invalidate all sessions
    await user.save();

    res.status(200).json({ success: true, message: 'Password reset successful. Please log in.' });
});

// ─── GET /api/auth/profile ────────────────────────────────────────────────────
exports.getProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    res.status(200).json({ success: true, data: user });
});

// ─── PUT /api/auth/profile ────────────────────────────────────────────────────
exports.updateProfile = asyncHandler(async (req, res, next) => {
    const { name, phone } = req.body;
    const user = await User.findByIdAndUpdate(
        req.user.id,
        { name, phone },
        { new: true, runValidators: true }
    );
    res.status(200).json({ success: true, data: user });
});

// ─── PUT /api/auth/change-password ───────────────────────────────────────────
exports.changePassword = asyncHandler(async (req, res, next) => {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');

    if (!(await user.matchPassword(currentPassword))) {
        return next(new AppError('Current password is incorrect.', 401));
    }

    user.password = newPassword;
    user.refreshToken = undefined; // Invalidate all other sessions
    await user.save();

    res.status(200).json({ success: true, message: 'Password updated successfully.' });
});
