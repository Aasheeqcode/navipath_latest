const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware'); // Import middleware
const { getFleet, addShip } = require('../controllers/fleetController');

// Add 'auth' as the second argument to protect these routes
router.get('/', auth, getFleet);
router.post('/', auth, addShip);

module.exports = router;