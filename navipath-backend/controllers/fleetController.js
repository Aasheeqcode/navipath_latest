const Ship = require('../models/Ship');

// @desc    Get ONLY the logged-in user's ships
// @route   GET /api/fleet
exports.getFleet = async (req, res) => {
    try {
        // 🔒 SECURITY CHECK:
        // Instead of Ship.find(), we use Ship.find({ ownerId: ... })
        // req.user.id comes from the authMiddleware verifying the token
        const ships = await Ship.find({ ownerId: req.user.id });
        
        res.json(ships);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// @desc    Add a ship to YOUR fleet
// @route   POST /api/fleet
exports.addShip = async (req, res) => {
    try {
        const { name, imo, type, status, destination, eta, image } = req.body;

        const newShip = new Ship({
            name,
            imo,
            type,
            status,
            destination,
            eta,
            image,
            
            // 🔒 STAMP THE OWNER:
            // We automatically assign the ship to the person making the request.
            ownerId: req.user.id 
        });

        const savedShip = await newShip.save();
        res.status(201).json(savedShip);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};