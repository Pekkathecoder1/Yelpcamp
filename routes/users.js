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

router.get('/logout', authController.logout);

module.exports = router;
