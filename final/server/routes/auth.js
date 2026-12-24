const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { requireAuth, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

// POST /api/auth/register
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || name.trim().length < 3) {
        return res.status(400).json({ error: 'Name must be at least 3 characters' });
    }
    if (!EMAIL_PATTERN.test(email || '')) {
        return res.status(400).json({ error: 'Enter a valid email' });
    }
    if (!password || password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    if (await User.findOne({ email: email.toLowerCase() })) {
        return res.status(409).json({ error: 'That email is already registered' });
    }


    const passwordHash = await bcrypt.hash(password, 10); // scramble the password. 10 is cost factor. scramble password 2^10 times.
    await User.create({ name, email, passwordHash });
    res.status(201).json({ message: 'Account created' });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() });
    //await: Pause right here on this line until the database finishes replying—and ONLY once the data comes back, move to the next line
    
    // Same message for both mistakes, so attackers learn nothing
    if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '2h' });
    res.json({ token, user: { name: user.name, email: user.email } });
});

// GET /api/auth/me  (protected: needs a token)
router.get('/me', requireAuth, (req, res) => {
    res.json({ id: req.user.id, email: req.user.email });
});

module.exports = router;