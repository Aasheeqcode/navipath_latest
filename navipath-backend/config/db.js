const mongoose = require('mongoose');

const connectDB = async () => {
    // If no MONGO_URI is provided, skip connecting to MongoDB (useful for local frontend-only dev)
   

    try {
        await mongoose.connect("mongodb://localhost:27017/navipath");
        console.log('✅ MongoDB Connected (MVC Mode)');
    } catch (error) {
        console.error('❌ Database Connection Failed:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;