// utils/verify-all-users.js — Quick dev utility to verify all users

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

async function run() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Set all unverified users to verified
    const result = await mongoose.connection.db
        .collection('users')
        .updateMany({ isVerified: false }, { $set: { isVerified: true } });

    console.log(`✅ Verified ${result.modifiedCount} user(s)`);

    // List all users
    const users = await mongoose.connection.db
        .collection('users')
        .find({}, { projection: { name: 1, email: 1, role: 1, isVerified: 1 } })
        .toArray();

    console.log('\nAll users:');
    users.forEach((u) => {
        console.log(`  - ${u.email} | role: ${u.role} | verified: ${u.isVerified}`);
    });

    await mongoose.connection.close();
    console.log('\n🔒 Done');
}

run().catch((err) => {
    console.error('Error:', err.message);
    process.exit(1);
});
