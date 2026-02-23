// controllers/admin.controller.js — Admin panel logic

const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Slot = require('../models/Slot');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { sendStatusUpdateEmail } = require('../utils/sendEmail');

// ─── GET /api/admin/stats — Dashboard analytics ───────────────────────────────
exports.getDashboardStats = asyncHandler(async (req, res) => {
    const [
        totalUsers,
        totalAppointments,
        pendingCount,
        approvedCount,
        cancelledCount,
        completedCount,
        todayAppointments,
        recentUsers,
    ] = await Promise.all([
        User.countDocuments({ role: 'user' }),
        Appointment.countDocuments(),
        Appointment.countDocuments({ status: 'pending' }),
        Appointment.countDocuments({ status: 'approved' }),
        Appointment.countDocuments({ status: 'cancelled' }),
        Appointment.countDocuments({ status: 'completed' }),
        Appointment.countDocuments({
            date: {
                $gte: new Date(new Date().setHours(0, 0, 0, 0)),
                $lte: new Date(new Date().setHours(23, 59, 59, 999)),
            },
        }),
        User.find({ role: 'user' })
            .sort({ createdAt: -1 })
            .limit(5)
            .select('name email createdAt isVerified'),
    ]);

    // Monthly booking trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrend = await Appointment.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
            $group: {
                _id: {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                },
                count: { $sum: 1 },
            },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Service popularity
    const serviceStats = await Appointment.aggregate([
        { $group: { _id: '$service', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
    ]);

    res.status(200).json({
        success: true,
        data: {
            users: { total: totalUsers, recent: recentUsers },
            appointments: {
                total: totalAppointments,
                today: todayAppointments,
                pending: pendingCount,
                approved: approvedCount,
                cancelled: cancelledCount,
                completed: completedCount,
            },
            monthlyTrend,
            serviceStats,
        },
    });
});

// ─── GET /api/admin/users — List all users ────────────────────────────────────
exports.getAllUsers = asyncHandler(async (req, res) => {
    const { search, role, verified, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (verified !== undefined) filter.isVerified = verified === 'true';
    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
        ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(filter);

    const users = await User.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .select('-refreshToken');

    res.status(200).json({
        success: true,
        count: users.length,
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        data: users,
    });
});

// ─── GET /api/admin/users/:id — Single user + their appointments ──────────────
exports.getUserById = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.params.id).select('-refreshToken');
    if (!user) return next(new AppError('User not found.', 404));

    const appointments = await Appointment.find({ userId: req.params.id })
        .sort({ date: -1 })
        .limit(20);

    res.status(200).json({ success: true, data: { user, appointments } });
});

// ─── PUT /api/admin/users/:id — Update user (activate/deactivate) ─────────────
exports.updateUser = asyncHandler(async (req, res, next) => {
    const { isActive, role, isVerified } = req.body;
    const user = await User.findByIdAndUpdate(
        req.params.id,
        { isActive, role, isVerified },
        { new: true, runValidators: true, select: '-refreshToken' }
    );
    if (!user) return next(new AppError('User not found.', 404));
    res.status(200).json({ success: true, data: user });
});

// ─── DELETE /api/admin/users/:id — Delete user ────────────────────────────────
exports.deleteUser = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.params.id);
    if (!user) return next(new AppError('User not found.', 404));
    if (user.role === 'admin') return next(new AppError('Cannot delete admin accounts.', 403));

    // Cancel all their pending/approved appointments and free slots
    const appointments = await Appointment.find({
        userId: req.params.id,
        status: { $in: ['pending', 'approved'] },
    });

    for (const appt of appointments) {
        if (appt.slotId) {
            await Slot.findByIdAndUpdate(appt.slotId, {
                $inc: { currentBookings: -1 },
                $set: { isBooked: false, bookedBy: null },
            });
        }
        appt.status = 'cancelled';
        appt.cancellationReason = 'Account deleted by admin';
        await appt.save();
    }

    await user.deleteOne();
    res.status(200).json({ success: true, message: 'User and their appointments deleted.' });
});

// ─── GET /api/admin/bookings — All appointments ───────────────────────────────
exports.getAllBookings = asyncHandler(async (req, res) => {
    const { status, date, service, page = 1, limit = 20, search } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (service) filter.service = service;
    if (date) {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        filter.date = { $gte: d, $lte: new Date(d.getTime() + 86400000) };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Appointment.countDocuments(filter);

    const bookings = await Appointment.find(filter)
        .populate('userId', 'name email phone')
        .sort({ date: -1 })
        .skip(skip)
        .limit(parseInt(limit));

    res.status(200).json({
        success: true,
        count: bookings.length,
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        data: bookings,
    });
});

// ─── PUT /api/admin/bookings/:id — Update appointment status ─────────────────
exports.updateBookingStatus = asyncHandler(async (req, res, next) => {
    const { status, adminNotes, cancellationReason } = req.body;
    const validStatuses = ['pending', 'approved', 'cancelled', 'completed'];

    if (!validStatuses.includes(status)) {
        return next(new AppError('Invalid status value.', 400));
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return next(new AppError('Appointment not found.', 404));

    // Free slot if cancelling
    if (status === 'cancelled' && appointment.slotId) {
        await Slot.findByIdAndUpdate(appointment.slotId, {
            $inc: { currentBookings: -1 },
            $set: { isBooked: false },
        });
    }

    appointment.status = status;
    appointment.processedBy = req.user.id;
    appointment.processedAt = new Date();
    if (cancellationReason) appointment.cancellationReason = cancellationReason;
    if (adminNotes) appointment.adminNotes = adminNotes;
    await appointment.save();

    // Notify user of status change
    const user = await User.findById(appointment.userId);
    if (user) sendStatusUpdateEmail(user, appointment).catch(console.error);

    res.status(200).json({ success: true, data: appointment });
});

// ─── POST /api/admin/slots/block — Block a slot or date ──────────────────────
exports.blockSlot = asyncHandler(async (req, res, next) => {
    const { date, time, blockReason, blockAllDay } = req.body;

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    if (blockAllDay) {
        // Block all slots for that day
        const result = await Slot.updateMany(
            { date: targetDate },
            { isBlocked: true, blockReason: blockReason || 'Blocked by admin' }
        );
        return res.status(200).json({
            success: true,
            message: `Blocked ${result.modifiedCount} slots for the entire day.`,
        });
    }

    // Block single slot
    const slot = await Slot.findOneAndUpdate(
        { date: targetDate, time },
        { isBlocked: true, blockReason: blockReason || 'Blocked by admin' },
        { new: true, upsert: true }
    );

    res.status(200).json({ success: true, data: slot });
});

// ─── GET /api/admin/export — Export bookings as CSV-friendly JSON ─────────────
exports.exportBookings = asyncHandler(async (req, res) => {
    const { from, to, status } = req.query;
    const filter = {};

    if (from || to) {
        filter.date = {};
        if (from) filter.date.$gte = new Date(from);
        if (to) filter.date.$lte = new Date(to);
    }
    if (status) filter.status = status;

    const bookings = await Appointment.find(filter)
        .populate('userId', 'name email phone')
        .sort({ date: 1 })
        .lean();

    // Format for CSV export
    const rows = bookings.map((b) => ({
        id: b._id.toString(),
        name: b.userId?.name || 'N/A',
        email: b.userId?.email || 'N/A',
        phone: b.userId?.phone || 'N/A',
        service: b.service,
        date: new Date(b.date).toISOString().split('T')[0],
        time: b.time,
        status: b.status,
        notes: b.notes || '',
        created: new Date(b.createdAt).toISOString(),
    }));

    res.status(200).json({ success: true, count: rows.length, data: rows });
});
