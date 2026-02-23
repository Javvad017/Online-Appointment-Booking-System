# 🔐 Security Checklist — BookMySlot

## Authentication & Authorization

- [x] **Passwords hashed** with bcrypt, salt factor 12
- [x] **JWT access + refresh tokens** (15m / 7d expiry)
- [x] **Refresh token stored hashed** in DB for server-side invalidation
- [x] **All secrets in `.env`** — never hardcoded
- [x] **Routes protected** via `protect` middleware (JWT verification)
- [x] **Role-based access control (RBAC)** — `authorize('admin')` middleware
- [x] **Email verification** before login is allowed
- [x] **Password reset via email** with hashed token (SHA-256)
- [x] **Token expiry enforced** — 24h for email verification, 30min for password reset
- [x] **Refresh tokens scoped** to `/api/auth/refresh` path only (cookie)
- [x] **Session invalidation on password change** — refreshToken cleared

## Input Validation & Sanitization

- [x] **express-validator** on all user inputs (register, login, booking, etc.)
- [x] **Strong password policy** — min 8 chars, uppercase, lowercase, number, special char
- [x] **NoSQL injection prevention** — `express-mongo-sanitize` strips `$` and `.` from inputs
- [x] **XSS prevention** — HTML tags stripped from all string inputs
- [x] **Body size limited** to 10kb (`express.json({ limit: '10kb' })`)
- [x] **Mongoose validation** — type enforcement, enums, maxlength on all fields

## HTTP Security

- [x] **Helmet.js** — sets Content-Security-Policy, X-Frame-Options, X-XSS-Protection, etc.
- [x] **CORS configured** — only allows specified frontend origin with credentials
- [x] **Secure cookies** — `httpOnly: true`, `sameSite: 'strict'`, `secure: true` in production
- [x] **Rate limiting** on:
  - Login/Register: 10 requests / 15 minutes per IP
  - Password reset: 5 requests / 1 hour per IP
  - General API: 200 requests / 10 minutes per IP

## Anti-Enumeration

- [x] **Login returns generic error** — "Invalid email or password" (never reveals which is wrong)
- [x] **Forgot password always returns 200** — prevents email enumeration
- [x] **Tokens are hashed before DB storage** — even if DB is compromised, raw tokens are safe

## Data Protection

- [x] **Password field excluded** from all queries by default (`select: false`)
- [x] **Refresh token excluded** from queries by default
- [x] **Admin notes excluded** from public-facing queries
- [x] **User can only access their own data** — ownership checks on bookings
- [x] **Admin cannot delete other admins** — protection against privilege abuse

## Booking Security

- [x] **Atomic slot locking** — `findOneAndUpdate` with `$expr` prevents race conditions
- [x] **No double booking** — capacity checks at DB query level
- [x] **Past date booking prevented** — server-side validation
- [x] **Slot freed on cancellation** — `$inc: { currentBookings: -1 }`
- [x] **Blocked dates/slots** — admin can block entire days or individual slots

## Error Handling

- [x] **Global error handler** — catches Mongoose, JWT, and custom errors
- [x] **Stack traces hidden** in production (only shown in development)
- [x] **Async error catcher** — no unhandled promise rejections
- [x] **Structured error responses** — consistent `{ success, message }` format

## Frontend Security

- [x] **Tokens stored in httpOnly cookies** (not accessible via JS — XSS safe)
- [x] **Access token also in localStorage** for Authorization header (short-lived, 15m)
- [x] **Automatic token refresh** with request queuing during refresh
- [x] **Redirect to login** on token expiry / refresh failure
- [x] **Route guards** — ProtectedRoute, AdminRoute, GuestRoute

## Production Hardening (To-Do Before Deployment)

- [ ] Generate strong random JWT secrets (48+ bytes)
- [ ] Use HTTPS (SSL/TLS certificate)
- [ ] Set `secure: true` on all cookies (auto in production mode)
- [ ] Enable MongoDB authentication and use connection string with auth
- [ ] Set `NODE_ENV=production`
- [ ] Consider adding CSRF tokens for cookie-based auth
- [ ] Add request logging to a file/service (Winston, Datadog, etc.)
- [ ] Set up MongoDB indexes in production
- [ ] Enable MongoDB connection pooling
- [ ] Add health check monitoring (UptimeRobot, etc.)
- [ ] Run `npm audit` and fix vulnerabilities
- [ ] Use PM2 or Docker for process management
