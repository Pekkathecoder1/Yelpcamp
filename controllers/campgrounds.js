const Campground = require('../models/campground');
const { campgroundSchema, campgroundEditSchema } = require('../utils/schemas');
const Apperror = require('../Errors/Apperror');

module.exports.index = async (req, res) => {
    const campgrounds = await Campground.find({});
    res.render('campgrounds/index', { campgrounds });
};

module.exports.renderNewForm = (req, res) => {
    res.render('campgrounds/new');
};

module.exports.createCampground = async (req, res) => {
    if (req.file) {
        req.body.image = req.file.path;
    }
    const result = campgroundSchema.validate(req.body);
    if (result.error) {
        const msg = result.error.details.map(el => el.message).join(',');
        throw new Apperror(msg, 400);
    }

    const camp = new Campground(req.body);
    const geoData = await fetch(`https://api.tomtom.com/search/2/geocode/${encodeURIComponent(req.body.location)}.json?key=${process.env.TOMTOM_API_KEY}`);
    const geoJson = await geoData.json();
    if (geoJson && geoJson.results && geoJson.results.length > 0) {
        camp.geometry = {
            type: 'Point',
            coordinates: [geoJson.results[0].position.lon, geoJson.results[0].position.lat]
        };
    } else {
        camp.geometry = {
            type: 'Point',
            coordinates: [0, 0]
        };
    }
    camp.author = res.locals.currentUser.id;
    await camp.save();

    req.flash('success', 'Successfully made a new campground!');
    res.redirect(`/campgrounds/${camp._id}`);
};

module.exports.showCampground = async (req, res) => {
    const { id } = req.params;
    const campground = await Campground.findById(id).populate('reviews');
    if (!campground) {
        req.flash('error', 'Cannot find that campground!');
        return res.redirect('/campgrounds');
    }
    res.render('campgrounds/show', { campground });
};

module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;
    const campground = await Campground.findById(id);
    if (!campground) {
        req.flash('error', 'Cannot find that campground!');
        return res.redirect('/campgrounds');
    }
    res.render('campgrounds/edit', { campground });
};

module.exports.updateCampground = async (req, res) => {
    const result = campgroundEditSchema.validate(req.body);
    if (result.error) {
        const msg = result.error.details.map(el => el.message).join(',');
        throw new Apperror(msg, 400);
    }

    const { id } = req.params;
    const camp = req.body;
    const geoData = await fetch(`https://api.tomtom.com/search/2/geocode/${encodeURIComponent(camp.location)}.json?key=${process.env.TOMTOM_API_KEY}`);
    const geoJson = await geoData.json();
    let geometry;
    if (geoJson && geoJson.results && geoJson.results.length > 0) {
        geometry = {
            type: 'Point',
            coordinates: [geoJson.results[0].position.lon, geoJson.results[0].position.lat]
        };
    } else {
        geometry = {
            type: 'Point',
            coordinates: [0, 0]
        };
    }
    await Campground.findByIdAndUpdate(id, { 
        title: camp.title, 
        price: camp.price, 
        description: camp.description, 
        location: camp.location,
        geometry: geometry
    });
    req.flash('success', 'Successfully updated campground!');
    res.redirect(`/campgrounds/${id}`);
};

module.exports.deleteCampground = async (req, res) => {
    const { id } = req.params;
    await Campground.findByIdAndDelete(id);
    req.flash('success', 'Successfully deleted campground!');
    res.redirect('/campgrounds');
};
