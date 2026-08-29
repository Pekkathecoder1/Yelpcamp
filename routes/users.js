const express = require('express');
const router = express.Router();
const authController = require('../Authentication/auth.controller');

router.get('/register', (req, res) => {
    res.render('users/register');
});

router.post('/register', authController.register);

router.get('/login', (req, res) => {
    res.render('users/login');
});

router.post('/login', authController.login);

router.get('/login/otp', (req, res) => {
    res.render('users/login-otp');
});

router.post('/request-otp', authController.requestOTP);
router.post('/verify-otp', authController.verifyOTP);

router.get('/logout', authController.logout);

module.exports = router;

