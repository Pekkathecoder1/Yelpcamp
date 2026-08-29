const nodemailer = require('nodemailer');
const config = require('../config/config');

const oauthConfig = {
    type: 'OAuth2',
    user: config.GOOGLE_USER,
    clientId: config.GOOGLE_CLIENT_ID,
    clientSecret: config.GOOGLE_CLIENT_SECRET,
    refreshToken: config.GOOGLE_REFRESH_TOKEN,
    accessToken: config.GOOGLE_ACCESS_TOKEN,
};

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: oauthConfig,
});

transporter.verify((error, success) => {
    if (error) {
        console.error("Gmail credentials verification failed:");
        console.error(error);
    } else {
        console.log("Gmail OAuth2 credentials are valid for YelpCamp!");
        console.log("Email service is ready.");
    }
});

module.exports = transporter;
