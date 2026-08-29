const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/config');
const Campground = require('../models/campground');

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

const isOwnerToAccess = async (req, res, next) => {
    const { id } = req.params;
    try {
        const campground = await Campground.findById(id);
        if (!campground) {
            req.flash('error', 'Cannot find that campground!');
            return res.redirect('/campgrounds');
        }
        if (!res.locals.currentUser || !campground.author || campground.author.toString() !== res.locals.currentUser.id) {
            req.flash('error', 'You do not have permission to access this campground!');
            return res.redirect('/campgrounds');
        }
        next();
    } catch (err) {
        req.flash('error', 'Something went wrong accessing this campground.');
        return res.redirect('/campgrounds');
    }
};

module.exports = { isLoggedIn, setCurrentUser, isOwnerToAccess };
