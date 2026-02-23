// utils/seeder.js — Admin user & slot seeder

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Slot = require('../models/Slot');
const connectDB = require('../config/db');

const WORKING_HOURS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];

/**
 * Generate time slots for the next N days (Mon–Sat, skip Sundays)
 */
const generateSlots = (days = 30) => {
    const slots = [];
    const now = new Date();

    for (let d = 0; d < days; d++) {
        const date = new Date(now);
        date.setDate(now.getDate() + d);
        date.setHours(0, 0, 0, 0);

        if (date.getDay() === 0) continue; // Skip Sundays

        WORKING_HOURS.forEach((time) => {
            slots.push({ date, time, isBooked: false, isBlocked: false });
        });
    }
    return slots;
};

const seed = async () => {
    await connectDB();

    // ── Admin user ──────────────────────────────────────────────────────────
    const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (!existing) {
        await User.create({
            name: process.env.ADMIN_NAME || 'System Admin',
            email: process.env.ADMIN_EMAIL || 'admin@example.com',
            password: process.env.ADMIN_PASSWORD || 'Admin@123456',
            role: 'admin',
            isVerified: true,
            isActive: true,
        });
        console.log('✅ Admin user created');
    } else {
        console.log('ℹ️  Admin user already exists');
    }

    // ── Slots ───────────────────────────────────────────────────────────────
    const slots = generateSlots(30);
    let created = 0;
    for (const slot of slots) {
        try {
            await Slot.findOneAndUpdate(
                { date: slot.date, time: slot.time },
                slot,
                { upsert: true, new: true }
            );
            created++;
        } catch (_) { } // Skip duplicates silently
    }
    console.log(`✅ ${created} slots seeded for the next 30 days`);

    await mongoose.connection.close();
    console.log('🔒 DB connection closed');
    process.exit(0);
};

seed().catch((err) => {
    console.error('❌ Seeder error:', err);
    process.exit(1);
});
