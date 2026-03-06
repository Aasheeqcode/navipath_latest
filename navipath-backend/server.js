require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Make MongoDB connection optional
let connectDB;
try {
    connectDB = require('./config/db');
} catch (error) {
    console.log('⚠️ Database config not found, running without MongoDB');
}

// Route Imports - make them optional
let authRoutes, fleetRoutes;
try {
    authRoutes = require('./routes/authRoutes');
} catch (error) {
    console.log('⚠️ Auth routes not available');
}

try {
    fleetRoutes = require('./routes/fleetRoutes');
} catch (error) {
    console.log('⚠️ Fleet routes not available');
}

const routeRoutes = require('./routes/routeRoutes');

// Initialize App
const app = express();
const PORT = process.env.PORT || 5000;

// Connect Database (optional - server can run without it)
if (connectDB) {
    connectDB().then(() => {
        console.log('✅ Database connected');
    }).catch(err => {
        console.log('⚠️ Database connection failed, continuing without it:', err.message);
    });
} else {
    console.log('⚠️ Running in standalone mode without database');
}

// Middleware
app.use(cors()); // Allow frontend to talk to backend
app.use(express.json()); // Parse JSON bodies

// Mount Routes (auth and fleet are optional)
if (authRoutes) {
    app.use('/api/auth', authRoutes);     // Login/Register
} else {
    app.use('/api/auth', (req, res) => res.status(503).json({ error: 'Auth service unavailable' }));
}

if (fleetRoutes) {
    app.use('/api/fleet', fleetRoutes);   // Ship Management
} else {
    app.use('/api/fleet', (req, res) => res.status(503).json({ error: 'Fleet service unavailable' }));
}

app.use('/api/routes', routeRoutes);  // Route Planning (works without MongoDB)

// Base Route
app.get('/', (req, res) => {
    res.send('API is running...');
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
