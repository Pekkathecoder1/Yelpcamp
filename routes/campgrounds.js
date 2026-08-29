const express = require('express');
const router = express.Router();
const Campground = require('../models/campground');
const { campgroundSchema, campgroundEditSchema } = require('../utils/schemas');
const catchAsync = require('../Errors/catchAsync');
const Apperror = require('../Errors/Apperror');
const { isLoggedIn, isOwnerToAccess } = require('../utils/middleware');

router.get('/', isLoggedIn, catchAsync(async (req, res, next) => {
    const campgrounds = await Campground.find({ author: res.locals.currentUser.id });
    res.render('campgrounds/index', { campgrounds });
}))

router.get('/new', isLoggedIn, (req, res) => {
    res.render('campgrounds/new');
});

router.post('/', isLoggedIn, catchAsync(async (req, res, next) => {
    const result = campgroundSchema.validate(req.body);
    if (result.error) {
        const msg = result.error.details.map(el => el.message).join(',');
        throw new Apperror(msg, 400);
    }

    const camp = new Campground(req.body);
    camp.author = res.locals.currentUser.id;
    await camp.save();

    req.flash('success', 'Successfully made a new campground!');
    res.redirect(`/campgrounds/${camp._id}`);
}))

router.get('/:id', isLoggedIn, isOwnerToAccess, catchAsync(async (req, res, next) => {
    const { id } = req.params;
    const campground = await Campground.findById(id).populate('reviews');
    if (!campground) {
        req.flash('error', 'Cannot find that campground!');
        return res.redirect('/campgrounds');
    }
    res.render('campgrounds/show', { campground });
}))

router.get('/:id/delete', isLoggedIn, isOwnerToAccess, catchAsync(async (req, res, next) => {
    const { id } = req.params;
    await Campground.findByIdAndDelete(id);
    req.flash('success', 'Successfully deleted campground!');
    res.redirect('/campgrounds');
}))

router.post('/:id/edit', isLoggedIn, isOwnerToAccess, catchAsync(async (req, res, next) => {
    const result = campgroundEditSchema.validate(req.body);
    if (result.error) {
        const msg = result.error.details.map(el => el.message).join(',');
        throw new Apperror(msg, 400);
    }

    const { id } = req.params;
    const camp = req.body;
    await Campground.findByIdAndUpdate(id, { title: camp.title, price: camp.price, description: camp.description, location: camp.location });
    req.flash('success', 'Successfully updated campground!');
    res.redirect(`/campgrounds/${id}`);
}))

router.get('/:id/edit', isLoggedIn, isOwnerToAccess, catchAsync(async (req, res, next) => {
    const { id } = req.params;
    const campground = await Campground.findById(id);
    if (!campground) {
        req.flash('error', 'Cannot find that campground!');
        return res.redirect('/campgrounds');
    }
    res.render('campgrounds/edit', { campground });
}))

module.exports = router;