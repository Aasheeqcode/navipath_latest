const express = require('express');
const router = express.Router();

const { calculateRoute, getAvailablePorts } = require('../controllers/routeController');

// 👇 THIS LINE MUST BE HERE
router.get('/ports', getAvailablePorts);
// Defines POST /api/routes/calculate
router.post('/calculate', calculateRoute);

module.exports = router;
