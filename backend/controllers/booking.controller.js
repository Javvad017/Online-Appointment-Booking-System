// controllers/booking.controller.js — Appointment booking logic

const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Slot = require('../models/Slot');
const User = require('../models/User');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { sendAppointmentConfirmation, sendStatusUpdateEmail } = require('../utils/sendEmail');

// ─── POST /api/book — Create appointment ─────────────────────────────────────
exports.createBooking = asyncHandler(async (req, res, next) => {
    const { date, time, service, notes } = req.body;

    const bookingDate = new Date(date);
    bookingDate.setHours(0, 0, 0, 0);

    // Prevent booking in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (bookingDate < today) {
        return next(new AppError('Cannot book an appointment in the past.', 400));
    }

    // ── Atomic slot locking using findOneAndUpdate ──────────────────────────
    // This is the critical section — prevents race conditions / double booking
    const slot = await Slot.findOneAndUpdate(
        {
            date: bookingDate,
            time: time,
            isBlocked: false,
            // Ensure there's capacity
            $expr: { $lt: ['$currentBookings', '$capacity'] },
        },
        {
            $inc: { currentBookings: 1 },
        },
        { new: true }
    );

    if (!slot) {
        return next(
            new AppError('This time slot is not available. Please choose another.', 409)
        );
    }

    // Update isBooked flag if slot is now full
    if (slot.currentBookings >= slot.capacity) {
        slot.isBooked = true;
        await slot.save();
    }

    // Create appointment document
    const appointment = await Appointment.create({
        userId: req.user.id,
        date: bookingDate,
        time,
        service,
        notes: notes || '',
        slotId: slot._id,
        status: 'pending',
    });

    // Link slot back to appointment
    slot.bookedBy = appointment._id;
    await slot.save();

    // Send confirmation email (async — don't block response)
    sendAppointmentConfirmation(req.user, appointment).catch(console.error);

    res.status(201).json({
        success: true,
        message: 'Appointment booked successfully. Awaiting approval.',
        data: appointment,
    });
});

// ─── GET /api/book/my — Get current user's appointments ──────────────────────
exports.getMyBookings = asyncHandler(async (req, res) => {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { userId: req.user.id };
    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Appointment.countDocuments(filter);

    const appointments = await Appointment.find(filter)
        .sort({ date: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean();

    res.status(200).json({
        success: true,
        count: appointments.length,
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        data: appointments,
    });
});

// ─── GET /api/book/:id — Get single appointment ───────────────────────────────
exports.getBooking = asyncHandler(async (req, res, next) => {
    const appointment = await Appointment.findById(req.params.id).populate('userId', 'name email');
    if (!appointment) return next(new AppError('Appointment not found.', 404));

    // Users can only view their own appointments
    if (
        req.user.role !== 'admin' &&
        appointment.userId._id.toString() !== req.user.id
    ) {
        return next(new AppError('Not authorized to view this appointment.', 403));
    }

    res.status(200).json({ success: true, data: appointment });
});

// ─── PUT /api/book/:id — User cancels their appointment ───────────────────────
exports.cancelBooking = asyncHandler(async (req, res, next) => {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return next(new AppError('Appointment not found.', 404));

    // Only owner can cancel
    if (appointment.userId.toString() !== req.user.id) {
        return next(new AppError('Not authorized to cancel this appointment.', 403));
    }

    if (['cancelled', 'completed'].includes(appointment.status)) {
        return next(new AppError(`Cannot cancel an appointment that is already ${appointment.status}.`, 400));
    }

    // Free up the slot
    if (appointment.slotId) {
        await Slot.findByIdAndUpdate(appointment.slotId, {
            $inc: { currentBookings: -1 },
            $set: { isBooked: false, bookedBy: null },
        });
    }

    appointment.status = 'cancelled';
    appointment.cancellationReason = req.body.reason || 'Cancelled by user';
    await appointment.save();

    // Notify user
    const user = await User.findById(req.user.id);
    sendStatusUpdateEmail(user, appointment).catch(console.error);

    res.status(200).json({ success: true, message: 'Appointment cancelled.', data: appointment });
});

// ─── GET /api/book/slots — Available slots for a given date ──────────────────
exports.getAvailableSlots = asyncHandler(async (req, res, next) => {
    const { date } = req.query;
    if (!date) return next(new AppError('Date query parameter is required.', 400));

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const slots = await Slot.find({
        date: targetDate,
        isBlocked: false,
        $expr: { $lt: ['$currentBookings', '$capacity'] },
    }).select('time capacity currentBookings').sort({ time: 1 }).lean();

    res.status(200).json({ success: true, count: slots.length, data: slots });
});
