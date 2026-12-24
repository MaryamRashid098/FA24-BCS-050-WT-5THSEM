const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'hudabeauty-dev-secret';

// Middleware: lets a request through only if it carries a valid token
// basically says u can access this page only if ur logged in. 
function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';        // "Bearer <token>"
    const token = header.startsWith('Bearer ') ? header.slice(7) : null; //trim bearer from it and keep token
    if (!token) return res.status(401).json({ error: 'Please log in first' });

    // if there is a token, check if it is real. 
    try {
        req.user = jwt.verify(token, JWT_SECRET);          // if verified, put user { id, email } in req.user
        next();                                            // valid: continue
    } catch {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
}

module.exports = { requireAuth, JWT_SECRET };