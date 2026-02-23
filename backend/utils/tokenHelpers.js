// utils/tokenHelpers.js — Cookie & token helpers

/**
 * Sets secure httpOnly cookies for access & refresh tokens
 */
const sendTokens = (res, user, statusCode = 200) => {
    const accessToken = user.getAccessToken();
    const refreshToken = user.getRefreshToken();

    // httpOnly cookies — not accessible by JS (prevents XSS theft)
    const cookieOptions = {
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    };

    res
        .cookie('accessToken', accessToken, {
            ...cookieOptions,
            maxAge: 15 * 60 * 1000, // 15 minutes
        })
        .cookie('refreshToken', refreshToken, {
            ...cookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            path: '/api/auth/refresh', // Scope refresh cookie to refresh endpoint only
        });

    res.status(statusCode).json({
        success: true,
        accessToken,   // Also send in body for Authorization header usage
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isVerified: user.isVerified,
            avatar: user.avatar,
        },
    });
};

/**
 * Clear auth cookies on logout
 */
const clearTokenCookies = (res) => {
    res
        .clearCookie('accessToken')
        .clearCookie('refreshToken', { path: '/api/auth/refresh' });
};

module.exports = { sendTokens, clearTokenCookies };
