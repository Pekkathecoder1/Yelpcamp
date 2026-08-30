const express = require('express');
// mergeParams: true is required so this router can access :id from the parent route in app.js
const router = express.Router({ mergeParams: true });
const reviews = require('../controllers/reviews');
const catchAsync = require('../Errors/catchAsync');
const { isLoggedIn, isOwnerToAccess } = require('../utils/middleware');

router.post('/', isLoggedIn, isOwnerToAccess, catchAsync(reviews.createReview));

router.get('/:reviewId/delete', isLoggedIn, isOwnerToAccess, catchAsync(reviews.deleteReview));

module.exports = router;
