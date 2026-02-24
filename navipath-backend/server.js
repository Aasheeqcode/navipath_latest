require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Route Imports
const authRoutes = require('./routes/authRoutes');
const fleetRoutes = require('./routes/fleetRoutes');
const routeRoutes = require('./routes/routeRoutes');

// Initialize App
const app = express();
const PORT = process.env.PORT || 5000;

// Connect Database
connectDB();

// Middleware
app.use(cors()); // Allow frontend to talk to backend
app.use(express.json()); // Parse JSON bodies

// Mount Routes
app.use('/api/auth', authRoutes);     // Login/Register
app.use('/api/fleet', fleetRoutes);   // Ship Management
app.use('/api/routes', routeRoutes);  // Route Planning

// Base Route
app.get('/', (req, res) => {
    res.send('API is running...');
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});