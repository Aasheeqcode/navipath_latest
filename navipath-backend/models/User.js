const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    companyName: { type: String, required: true },
    imoNumber: { type: String }, // Optional but good for verification
    fleetSize: { type: String },
    role: { type: String, default: 'manager' }, // 'admin', 'manager', 'captain'
    createdAt: { type: Date, default: Date.now }
});

// Hash password before saving
// ✅ NEW (The Working Code)
UserSchema.pre('save', async function() { // No 'next' parameter here
    if (!this.isModified('password')) return; // Just return undefined
    
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    // No need to call next(), the async function finishing signals "done"
});

module.exports = mongoose.model('User', UserSchema);