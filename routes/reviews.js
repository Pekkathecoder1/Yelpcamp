const express = require('express');
// mergeParams: true is required so this router can access :id from the parent route in app.js
const router = express.Router({ mergeParams: true });
const Campground = require('../models/campground');
const Review = require('../models/review');
const catchAsync = require('../Errors/catchAsync');
const Apperror = require('../Errors/Apperror');
const { isLoggedIn, isOwnerToAccess } = require('../utils/middleware');

router.post('/', isLoggedIn, isOwnerToAccess, catchAsync(async (req, res) => {
    const campground = await Campground.findById(req.params.id);
    const review = new Review(req.body.review);
    campground.reviews.push(review);
    await review.save();
    await campground.save();
    req.flash('success', 'Created new review!');
    res.redirect(`/campgrounds/${campground._id}`);
}))

router.get('/:reviewId/delete', isLoggedIn, isOwnerToAccess, catchAsync(async (req, res) => {
    const { id, reviewId } = req.params;
    await Campground.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    await Review.findByIdAndDelete(reviewId);
    req.flash('success', 'Successfully deleted review!');
    res.redirect(`/campgrounds/${id}`);
}))

module.exports = router;
