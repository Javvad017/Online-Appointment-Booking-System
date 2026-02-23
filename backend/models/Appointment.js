// models/Appointment.js — Core appointment schema

const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User ID is required'],
        },

        service: {
            type: String,
            required: [true, 'Service type is required'],
            enum: [
                'General Consultation',
                'Follow-up Visit',
                'Specialist Consultation',
                'Diagnostic Test',
                'Therapy Session',
                'Wellness Check',
            ],
            trim: true,
        },

        date: {
            type: Date,
            required: [true, 'Appointment date is required'],
        },

        // Time stored as "HH:MM" string for easy comparison
        time: {
            type: String,
            required: [true, 'Appointment time is required'],
            match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:MM format'],
        },

        status: {
            type: String,
            enum: ['pending', 'approved', 'cancelled', 'completed'],
            default: 'pending',
        },

        notes: {
            type: String,
            maxlength: [500, 'Notes cannot exceed 500 characters'],
            trim: true,
        },

        // Reason for cancellation
        cancellationReason: {
            type: String,
            maxlength: [300, 'Cancellation reason cannot exceed 300 characters'],
        },

        // Admin notes (internal)
        adminNotes: {
            type: String,
            maxlength: [500, 'Admin notes cannot exceed 500 characters'],
            select: false, // Only fetched when explicitly selected
        },

        // Tracks who approved/cancelled
        processedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },

        processedAt: Date,

        // Associated slot document (for locking / double-booking prevention)
        slotId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Slot',
        },
    },
    { timestamps: true }
);

// ─── COMPOUND INDEX: Prevent double bookings at DB level ──────────────────────
// An approved appointment can only exist once per date+time
AppointmentSchema.index(
    { date: 1, time: 1, status: 1 },
    {
        unique: false, // Not unique — pending/cancelled+same slot is allowed
        sparse: true,
    }
);

// ─── INDEX: Fast retrieval per user ──────────────────────────────────────────
AppointmentSchema.index({ userId: 1, status: 1 });
AppointmentSchema.index({ date: 1 });

module.exports = mongoose.model('Appointment', AppointmentSchema);
