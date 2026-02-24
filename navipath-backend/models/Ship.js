const mongoose = require('mongoose');

const ShipSchema = new mongoose.Schema({
    name: { type: String, required: true },
    imo: { type: String, required: true, unique: true },
    type: { type: String, default: 'Cargo' },
    status: { 
        type: String, 
        enum: ['En Route', 'Docked', 'Delayed', 'Maintenance'],
        default: 'Docked'
    },
    currentLocation: {
        lat: Number,
        lng: Number
    },
    destination: String,
    eta: String,
    image: String, // URL to image
   ownerId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: true 
    }
});

module.exports = mongoose.model('Ship', ShipSchema);