// utils/sendEmail.js — Nodemailer email utility

const nodemailer = require('nodemailer');

/**
 * Creates a reusable email transporter using environment credentials.
 * Works with Gmail (App Password), SMTP, or any email provider.
 */
const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT, 10),
        secure: parseInt(process.env.EMAIL_PORT, 10) === 465, // true for port 465
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
};

/**
 * Send an email
 * @param {Object} options - { to, subject, html, text }
 */
const sendEmail = async ({ to, subject, html, text }) => {
    const transporter = createTransporter();

    const mailOptions = {
        from: process.env.EMAIL_FROM,
        to,
        subject,
        text: text || '',
        html: html || '',
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 Email sent: ${info.messageId} → ${to}`);
    return info;
};

// ─── Templated Emails ─────────────────────────────────────────────────────────

/**
 * Send email verification link
 */
exports.sendVerificationEmail = async (user, token) => {
    const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;
    await sendEmail({
        to: user.email,
        subject: '✅ Verify Your Email — Appointment Booking',
        html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;">
        <h2 style="color:#6366f1;">Welcome, ${user.name}!</h2>
        <p>Thank you for registering. Please verify your email to activate your account.</p>
        <a href="${verifyUrl}"
          style="display:inline-block;padding:12px 24px;background:#6366f1;color:#fff;
                 border-radius:8px;text-decoration:none;font-weight:bold;">
          Verify Email
        </a>
        <p style="margin-top:16px;color:#888;font-size:12px;">
          Link expires in <strong>24 hours</strong>. If you didn't register, ignore this email.
        </p>
        <p style="color:#888;font-size:12px;">Or paste this URL: ${verifyUrl}</p>
      </div>
    `,
    });
};

/**
 * Send password reset link
 */
exports.sendPasswordResetEmail = async (user, token) => {
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
    await sendEmail({
        to: user.email,
        subject: '🔐 Password Reset — Appointment Booking',
        html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;">
        <h2 style="color:#6366f1;">Password Reset Request</h2>
        <p>Hi <strong>${user.name}</strong>, you requested to reset your password.</p>
        <a href="${resetUrl}"
          style="display:inline-block;padding:12px 24px;background:#ef4444;color:#fff;
                 border-radius:8px;text-decoration:none;font-weight:bold;">
          Reset Password
        </a>
        <p style="margin-top:16px;color:#888;font-size:12px;">
          Link expires in <strong>30 minutes</strong>. If you didn't request this, ignore the email.
        </p>
        <p style="color:#888;font-size:12px;">Or paste this URL: ${resetUrl}</p>
      </div>
    `,
    });
};

/**
 * Send appointment confirmation email
 */
exports.sendAppointmentConfirmation = async (user, appointment) => {
    const dateStr = new Date(appointment.date).toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
    await sendEmail({
        to: user.email,
        subject: '📅 Appointment Confirmed — Appointment Booking',
        html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;">
        <h2 style="color:#6366f1;">Your Appointment is Booked!</h2>
        <p>Hi <strong>${user.name}</strong>, your appointment has been booked successfully.</p>
        <table style="width:100%;border-collapse:collapse;margin-top:16px;">
          <tr><td style="padding:8px;background:#f4f4f8;font-weight:bold;">Service</td>
              <td style="padding:8px;">${appointment.service}</td></tr>
          <tr><td style="padding:8px;background:#f4f4f8;font-weight:bold;">Date</td>
              <td style="padding:8px;">${dateStr}</td></tr>
          <tr><td style="padding:8px;background:#f4f4f8;font-weight:bold;">Time</td>
              <td style="padding:8px;">${appointment.time}</td></tr>
          <tr><td style="padding:8px;background:#f4f4f8;font-weight:bold;">Status</td>
              <td style="padding:8px;color:#f59e0b;font-weight:bold;">Pending Approval</td></tr>
        </table>
        <p style="margin-top:16px;color:#888;font-size:12px;">
          You will be notified once an admin approves your appointment.
        </p>
      </div>
    `,
    });
};

/**
 * Send appointment status update email
 */
exports.sendStatusUpdateEmail = async (user, appointment) => {
    const statusColor = appointment.status === 'approved' ? '#22c55e' : '#ef4444';
    await sendEmail({
        to: user.email,
        subject: `📋 Appointment ${appointment.status.toUpperCase()} — Appointment Booking`,
        html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;">
        <h2 style="color:${statusColor};">
          Appointment ${appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
        </h2>
        <p>Hi <strong>${user.name}</strong>, your appointment status has been updated.</p>
        <p><strong>Service:</strong> ${appointment.service}</p>
        <p><strong>New Status:</strong>
          <span style="color:${statusColor};font-weight:bold;">${appointment.status.toUpperCase()}</span>
        </p>
        ${appointment.cancellationReason
                ? `<p><strong>Reason:</strong> ${appointment.cancellationReason}</p>`
                : ''}
      </div>
    `,
    });
};
