const User = require('../models/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/config');
const Apperror = require('../Errors/Apperror');
const catchAsync = require('../Errors/catchAsync');

const register = catchAsync(async (req, res) => {
    const { username, email, password } = req.body;
    
    const isAlreadyRegistered = await User.findOne({
        $or: [{ email }, { username }]
    });
    
    if (isAlreadyRegistered) {
        req.flash('error', 'User already registered');
        return res.redirect('/register');
    }
    
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const user = new User({
        username,
        email,
        password: hashedPassword
    });
    await user.save();
    
    const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, {
        expiresIn: '7d'
    });
    
    res.cookie('token', token, {
        httpOnly: true,
        expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
    });
    
    req.flash('success', 'Welcome to YelpCamp!');
    res.redirect('/campgrounds');
});

const login = catchAsync(async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ username: username });

    if (!user) {
        req.flash('error', "User doesn't exist");
        return res.redirect('/login');
    }

    const valid = await bcrypt.compare(password, user.password);

    if (valid) {
        const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, {
            expiresIn: '7d'
        });
        
        res.cookie('token', token, {
            httpOnly: true,
            expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
        });

        req.flash('success', 'Login Success! Welcome back.');
        res.redirect('/campgrounds');
    } else {
        req.flash('error', 'Wrong Password');
        res.redirect('/login');
    }
});

const logout = (req, res) => {
    res.clearCookie('token');
    req.flash('success', 'Goodbye!');
    res.redirect('/campgrounds');
};

module.exports = { register, login, logout };
