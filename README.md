<<<<<<< HEAD
# Online-Appointment-Booking-System
=======
# 🚀 BookMySlot — Online Appointment Booking System

## Complete Setup Guide

---

### Prerequisites

- **Node.js** v18+ (LTS recommended)
- **MongoDB** running locally or a cloud URI (MongoDB Atlas)
- **npm** or **yarn**
- **Git** (optional)

---

## 📦 Step 1 — Backend Setup

```bash
cd backend

# 1. Install dependencies
npm install

# 2. Create .env file (copy from example and update values)
cp .env.example .env

# 3. Edit .env with your actual values:
#    - MONGO_URI: Your MongoDB connection string
#    - JWT_ACCESS_SECRET: A strong random secret (32+ chars)
#    - JWT_REFRESH_SECRET: A different strong random secret
#    - EMAIL_USER/EMAIL_PASS: Your Gmail + App Password
#    - CLIENT_URL: Your frontend URL

# 4. Seed database (creates admin user + 30 days of time slots)
node utils/seeder.js

# 5. Start the server
npm run dev
```

The backend will start on `http://localhost:5000`.

### Generate Strong JWT Secrets

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Gmail App Password Setup

1. Go to [myaccount.google.com/security](https://myaccount.google.com/security)
2. Enable 2-Step Verification
3. Go to App passwords → Generate one for "Mail"
4. Use that 16-char password as `EMAIL_PASS` in `.env`

---

## 💻 Step 2 — Frontend Setup

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Create .env (already created — verify the API URL)
# VITE_API_URL=http://localhost:5000/api

# 3. Start dev server
npm run dev
```

The frontend will start on `http://localhost:5173` (Vite default).

---

## 🔐 Default Admin Credentials

| Field    | Value              |
|----------|--------------------|
| Email    | admin@example.com  |
| Password | Admin@123456       |

> ⚠️ Change these immediately in production!

---

## 📡 API Endpoints Reference

### Authentication

| Method | Endpoint                          | Auth     | Description              |
|--------|-----------------------------------|----------|--------------------------|
| POST   | `/api/auth/register`              | Public   | Register new user        |
| POST   | `/api/auth/login`                 | Public   | Login                    |
| POST   | `/api/auth/logout`                | Bearer   | Logout                   |
| POST   | `/api/auth/refresh`               | Cookie   | Refresh access token     |
| GET    | `/api/auth/verify-email/:token`   | Public   | Verify email             |
| POST   | `/api/auth/forgot-password`       | Public   | Request password reset   |
| POST   | `/api/auth/reset-password/:token` | Public   | Reset password           |
| GET    | `/api/auth/profile`               | Bearer   | Get profile              |
| PUT    | `/api/auth/profile`               | Bearer   | Update profile           |
| PUT    | `/api/auth/change-password`       | Bearer   | Change password          |

### Bookings

| Method | Endpoint             | Auth   | Description            |
|--------|----------------------|--------|------------------------|
| GET    | `/api/book/slots`    | Bearer | Get available slots    |
| POST   | `/api/book`          | Bearer | Create booking         |
| GET    | `/api/book/my`       | Bearer | Get my bookings        |
| GET    | `/api/book/:id`      | Bearer | Get single booking     |
| PUT    | `/api/book/:id`      | Bearer | Cancel booking         |

### Admin

| Method | Endpoint                    | Auth  | Description           |
|--------|-----------------------------|-------|-----------------------|
| GET    | `/api/admin/stats`          | Admin | Dashboard analytics   |
| GET    | `/api/admin/users`          | Admin | List all users        |
| GET    | `/api/admin/users/:id`      | Admin | Get user details      |
| PUT    | `/api/admin/users/:id`      | Admin | Update user           |
| DELETE | `/api/admin/users/:id`      | Admin | Delete user           |
| GET    | `/api/admin/bookings`       | Admin | List all bookings     |
| PUT    | `/api/admin/bookings/:id`   | Admin | Update booking status |
| POST   | `/api/admin/slots/block`    | Admin | Block time slot       |
| GET    | `/api/admin/export`         | Admin | Export bookings CSV   |

---

## 🏗 Project Structure

```
backend/
├── config/
│   └── db.js                # MongoDB connection
├── controllers/
│   ├── admin.controller.js  # Admin panel logic
│   ├── auth.controller.js   # Authentication logic
│   └── booking.controller.js# Booking logic
├── middleware/
│   ├── auth.js              # JWT + RBAC middleware
│   ├── errorHandler.js      # Global error handler
│   ├── rateLimiter.js       # Rate limiting configs
│   └── validate.js          # Validation middleware
├── models/
│   ├── Appointment.js       # Appointment schema
│   ├── Slot.js              # Time slot schema
│   └── User.js              # User schema + methods
├── routes/
│   ├── admin.routes.js      # Admin endpoints
│   ├── auth.routes.js       # Auth endpoints
│   └── booking.routes.js    # Booking endpoints
├── utils/
│   ├── seeder.js            # DB seed script
│   ├── sendEmail.js         # Nodemailer templates
│   └── tokenHelpers.js      # Cookie/token helpers
├── server.js                # Express entry point
├── .env                     # Environment variables
└── package.json

frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx       # Navigation bar
│   │   └── ProtectedRoute.jsx
│   ├── context/
│   │   └── AuthContext.jsx  # Auth state management
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── AdminBookings.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── AdminUsers.jsx
│   │   ├── BookAppointment.jsx
│   │   ├── Dashboard.jsx
│   │   ├── ForgotPassword.jsx
│   │   ├── Login.jsx
│   │   ├── MyBookings.jsx
│   │   ├── Profile.jsx
│   │   ├── Register.jsx
│   │   ├── ResetPassword.jsx
│   │   └── VerifyEmail.jsx
│   ├── services/
│   │   ├── admin.service.js
│   │   ├── api.js           # Axios + interceptors
│   │   ├── auth.service.js
│   │   └── booking.service.js
│   ├── App.jsx              # Routing
│   ├── index.css            # Full design system
│   └── main.jsx
├── index.html
├── .env
└── package.json
```

---

## 🚢 Deployment Guide

### Backend (Railway / Render / VPS)

1. Set all `.env` variables as environment variables
2. Set `NODE_ENV=production`
3. Use `MONGO_URI` pointing to MongoDB Atlas
4. Start command: `npm start` (runs `node server.js`)
5. Ensure your CORS `CLIENT_URL` matches the deployed frontend URL

### Frontend (Vercel / Netlify)

1. Set `VITE_API_URL` to your deployed backend URL
2. Build command: `npm run build`
3. Publish directory: `dist/`
4. Add redirects for SPA routing:
   - **Vercel**: create `vercel.json`:
     ```json
     { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
     ```
   - **Netlify**: create `_redirects` in `public/`:
     ```
     /* /index.html 200
     ```

### MongoDB Atlas

1. Create free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Whitelist your server IP (or 0.0.0.0/0 for dev)
3. Create a database user
4. Get connection string and set as `MONGO_URI`

---

## 🧪 Testing the Flow

1. **Register** a new user → Check email for verification link
2. **Verify email** → Click the link
3. **Login** → Redirected to dashboard
4. **Book appointment** → Select date → time → service → confirm
5. **View bookings** → See pending status
6. **Login as admin** (admin@example.com / Admin@123456)
7. **Admin dashboard** → View stats & charts
8. **Approve/Reject** bookings → User gets email notification
9. **Export** bookings as CSV

---
>>>>>>> 872655a (Initial project setup)
