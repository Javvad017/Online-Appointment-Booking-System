// models/Slot.js — Available time slot schema with booking lock

const mongoose = require('mongoose');

const SlotSchema = new mongoose.Schema(
    {
        date: {
            type: Date,
            required: [true, 'Slot date is required'],
        },

        // Time in "HH:MM" 24h format
        time: {
            type: String,
            required: [true, 'Slot time is required'],
            match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:MM format'],
        },

        isBooked: {
            type: Boolean,
            default: false,
        },

        // Reference to the appointment that booked this slot
        bookedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Appointment',
            default: null,
        },

        // Admin can manually block a slot (e.g., holiday, maintenance)
        isBlocked: {
            type: Boolean,
            default: false,
        },

        blockReason: {
            type: String,
            maxlength: [200, 'Block reason cannot exceed 200 characters'],
        },

        // Max concurrent appointments per slot (default 1 = single booking)
        capacity: {
            type: Number,
            default: 1,
            min: [1, 'Capacity must be at least 1'],
        },

        currentBookings: {
            type: Number,
            default: 0,
            min: [0, 'Current bookings cannot be negative'],
        },
    },
    { timestamps: true }
);

// ─── UNIQUE COMPOUND INDEX: One slot record per date+time ─────────────────────
SlotSchema.index({ date: 1, time: 1 }, { unique: true });

// ─── VIRTUAL: Is the slot available? ─────────────────────────────────────────
SlotSchema.virtual('isAvailable').get(function () {
    return !this.isBlocked && this.currentBookings < this.capacity;
});

SlotSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Slot', SlotSchema);
