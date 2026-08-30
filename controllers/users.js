const User = require('../models/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { JWT_SECRET, GOOGLE_USER } = require('../config/config');
const Apperror = require('../Errors/Apperror');
const transporter = require('../services/email.service');

const otpStore = {};

module.exports.renderRegisterForm = (req, res) => {
    res.render('users/register');
};

module.exports.register = async (req, res) => {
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
};

module.exports.renderLoginForm = (req, res) => {
    res.render('users/login');
};

module.exports.login = async (req, res) => {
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
};

module.exports.renderOtpForm = (req, res) => {
    res.render('users/login-otp');
};

module.exports.logout = (req, res) => {
    res.clearCookie('token');
    req.flash('success', 'Goodbye!');
    res.redirect('/campgrounds');
};

async function sendEmail(to, subject, text) {
    const info = await transporter.sendMail({
        from: `"YelpCamp" <${GOOGLE_USER}>`,
        to: to,
        subject: subject,
        text: text,
    });
    console.log("Email sent:", info.messageId);
}

module.exports.requestOTP = async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    otpStore[email] = {
        otp,
        expiresAt: Date.now() + 5 * 60 * 1000 // 5 minutes
    };

    console.log("Generated OTP for", email, ":", otp);

    await sendEmail(
        email,
        "YelpCamp OTP Verification",
        `Your verification code is: ${otp}. This code is valid for 5 minutes.`
    );

    return res.status(200).json({ message: "OTP sent successfully" });
};

module.exports.verifyOTP = async (req, res) => {
    const { email, otp } = req.body;
    if (!email || !otp) {
        return res.status(400).json({ message: "Email and OTP are required" });
    }

    const record = otpStore[email];
    if (!record) {
        return res.status(400).json({ message: "No OTP request found for this email" });
    }

    if (Date.now() > record.expiresAt) {
        delete otpStore[email];
        return res.status(400).json({ message: "OTP has expired" });
    }

    if (record.otp !== otp) {
        return res.status(400).json({ message: "Invalid OTP" });
    }

    delete otpStore[email];

    let user = await User.findOne({ email });
    if (!user) {
        const baseUsername = email.split("@")[0];
        const uniqueSuffix = crypto.randomBytes(3).toString("hex");
        const username = `${baseUsername}_${uniqueSuffix}`;

        const randomPassword = crypto.randomBytes(16).toString("hex");
        const salt = await bcrypt.genSalt(12);
        const hashedPassword = await bcrypt.hash(randomPassword, salt);

        user = await User.create({
            username,
            email,
            password: hashedPassword
        });
    }

    const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, {
        expiresIn: '7d'
    });

    res.cookie('token', token, {
        httpOnly: true,
        expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
    });

    return res.status(200).json({ message: "Authenticated successfully via OTP", user, redirectUrl: "/campgrounds" });
};
