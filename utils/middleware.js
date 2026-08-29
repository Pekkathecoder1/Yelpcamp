const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/config');

const isLoggedIn = (req, res, next) => {
    const token = req.cookies && req.cookies.token;
    
    if (!token) {
        res.locals.currentUser = null;
        req.flash('error', 'You must be signed in first!');
        return res.redirect('/login');
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        res.locals.currentUser = decoded;
        next();
    } catch (err) {
        res.locals.currentUser = null;
        req.flash('error', 'Invalid or expired session. Please log in again.');
        res.clearCookie('token');
        return res.redirect('/login');
    }
};

const setCurrentUser = (req, res, next) => {
    const token = req.cookies && req.cookies.token;
    if (token) {
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            res.locals.currentUser = decoded;
        } catch (err) {
            res.locals.currentUser = null;
        }
    } else {
        res.locals.currentUser = null;
    }
    next();
};

module.exports = { isLoggedIn, setCurrentUser };
