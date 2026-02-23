// models/User.js — User schema with security features

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            maxlength: [80, 'Name cannot exceed 80 characters'],
        },

        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
        },

        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [8, 'Password must be at least 8 characters'],
            select: false, // Never returned in queries by default
        },

        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user',
        },

        isVerified: {
            type: Boolean,
            default: false,
        },

        // Email verification token (hashed)
        emailVerificationToken: String,
        emailVerificationExpire: Date,

        // Password reset token (hashed)
        passwordResetToken: String,
        passwordResetExpire: Date,

        // Refresh token storage (server-side invalidation support)
        refreshToken: {
            type: String,
            select: false,
        },

        phone: {
            type: String,
            trim: true,
        },

        avatar: {
            type: String,
            default: '',
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

// ─── PRE-SAVE HOOK: Hash password before saving ───────────────────────────────
UserSchema.pre('save', async function (next) {
    // Only hash if password field was modified
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(12); // cost factor 12 — production safe
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// ─── METHOD: Compare entered password with stored hash ───────────────────────
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// ─── METHOD: Generate signed Access JWT (short-lived) ────────────────────────
UserSchema.methods.getAccessToken = function () {
    return jwt.sign(
        { id: this._id, role: this.role },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: process.env.JWT_ACCESS_EXPIRE || '15m' }
    );
};

// ─── METHOD: Generate signed Refresh JWT (long-lived) ────────────────────────
UserSchema.methods.getRefreshToken = function () {
    return jwt.sign(
        { id: this._id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d' }
    );
};

// ─── METHOD: Create email verification token ─────────────────────────────────
UserSchema.methods.getEmailVerificationToken = function () {
    const rawToken = crypto.randomBytes(32).toString('hex');
    // Store hashed version in DB — never raw token
    this.emailVerificationToken = crypto
        .createHash('sha256')
        .update(rawToken)
        .digest('hex');
    this.emailVerificationExpire = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    return rawToken; // Send raw token via email
};

// ─── METHOD: Create password reset token ─────────────────────────────────────
UserSchema.methods.getPasswordResetToken = function () {
    const rawToken = crypto.randomBytes(32).toString('hex');
    this.passwordResetToken = crypto
        .createHash('sha256')
        .update(rawToken)
        .digest('hex');
    this.passwordResetExpire = Date.now() + 30 * 60 * 1000; // 30 minutes
    return rawToken;
};

module.exports = mongoose.model('User', UserSchema);
