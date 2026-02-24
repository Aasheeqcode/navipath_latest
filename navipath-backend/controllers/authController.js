const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// @desc    Register a new Fleet Manager
// @route   POST /api/auth/register
exports.registerUser = async (req, res) => {
    try {
        const { fullName, email, password, companyName, imoNumber, fleetSize } = req.body;

        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists' });

        user = new User({ fullName, email, password, companyName, imoNumber, fleetSize });
        await user.save();

        // Create Token
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret123', { expiresIn: '1d' });
        res.status(201).json({ token, user: { id: user._id, name: user.fullName, company: user.companyName } });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// @desc    Login User
// @route   POST /api/auth/login
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        
        if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret123', { expiresIn: '1d' });
        res.json({ token, user: { id: user._id, name: user.fullName, company: user.companyName } });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};