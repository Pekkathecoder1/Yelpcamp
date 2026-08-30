const express = require('express');
const router = express.Router();
const campgrounds = require('../controllers/campgrounds');
const catchAsync = require('../Errors/catchAsync');
const { isLoggedIn, isOwnerToAccess } = require('../utils/middleware');
const multer = require('multer');
const { storage } = require('../cloudinary');
const upload = multer({ storage });

router.route('/')
    .get(isLoggedIn, catchAsync(campgrounds.index))
    .post(isLoggedIn, upload.single('image'), catchAsync(campgrounds.createCampground));

router.get('/new', isLoggedIn, campgrounds.renderNewForm);

router.route('/:id')
    .get(isLoggedIn, isOwnerToAccess, catchAsync(campgrounds.showCampground));

router.get('/:id/delete', isLoggedIn, isOwnerToAccess, catchAsync(campgrounds.deleteCampground));

router.route('/:id/edit')
    .get(isLoggedIn, isOwnerToAccess, catchAsync(campgrounds.renderEditForm))
    .post(isLoggedIn, isOwnerToAccess, catchAsync(campgrounds.updateCampground));

module.exports = router;