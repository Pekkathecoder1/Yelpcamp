const express = require('express');
const router = express.Router();
const users = require('../controllers/users');
const catchAsync = require('../Errors/catchAsync');

router.route('/register')
    .get(users.renderRegisterForm)
    .post(catchAsync(users.register));

router.route('/login')
    .get(users.renderLoginForm)
    .post(catchAsync(users.login));

router.get('/login/otp', users.renderOtpForm);

router.post('/request-otp', catchAsync(users.requestOTP));
router.post('/verify-otp', catchAsync(users.verifyOTP));

router.get('/logout', users.logout);

module.exports = router;

