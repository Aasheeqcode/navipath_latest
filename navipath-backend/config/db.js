const mongoose = require('mongoose');

const connectDB = async () => {
    // If no MONGO_URI is provided, skip connecting to MongoDB (useful for local frontend-only dev)
    if (!process.env.MONGO_URI) {
        console.log('⚠️  No MONGO_URI provided — skipping MongoDB connection (dev mode)');
        return;
    }

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected (MVC Mode)');
    } catch (error) {
        console.error('❌ Database Connection Failed:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;