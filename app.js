if (process.env.NODE_ENV !== "production") {
    require('dotenv').config();
}
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');
const cookieParser = require('cookie-parser');
const app = express();
const path = require('path');

const Campground = require('./models/campground');
const User = require('./models/user');
const { campgroundSchema } = require('./utils/schemas');
const Apperror = require('./Errors/Apperror.js');
const catchAsync = require('./Errors/catchAsync.js');
const { setCurrentUser } = require('./utils/middleware');

const campgroundsRoutes = require('./routes/campgrounds');
const reviewsRoutes = require('./routes/reviews');
const userRoutes = require('./routes/users');

const sessionConfig = {
    secret: 'babulakebabubalayyababu',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
}

app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, 'public')))
app.use(session(sessionConfig));
app.use(flash());
app.use(cookieParser());
app.use(setCurrentUser);

// Flash middleware
app.use((req, res, next) => {
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    next();
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('Database connected');
    })
    .catch((err) => {
        console.log('Database connection error:', err);
    });

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.get('/', (req, res) => {
    res.render('home');
})

app.post('/makecampground', catchAsync(async (req, res, next) => {
    const result = campgroundSchema.validate(req.body);
    if (result.error) {
        const msg = result.error.details.map(el => el.message).join(',');
        throw new Apperror(msg, 400);
    }

    const camp = new Campground(req.body);
    await camp.save();

    req.flash('success', 'Successfully made a new campground!');
    res.redirect(`/campgrounds/${camp._id}`);
}))

app.get('/makecampground', catchAsync(async (req, res, next) => {
    res.render('campgrounds/new');
}))

app.use('/', userRoutes);
app.use('/campgrounds', campgroundsRoutes);
app.use('/campgrounds/:id/reviews', reviewsRoutes);

app.all(/.*/, (req, res, next) => {
    next(new Apperror("Page Not Foundddd", 404));
});

app.use((err, req, res, next) => {
    const { statusCode = 500, message = 'Kuch toh gadbad hai daya' } = err;
    res.status(statusCode);
    if (statusCode === 404) {
        return res.render('404', { message, statusCode });
    }
    res.render('error', { message, statusCode });
})

app.listen(3000, () => {
    console.log('listening on port 3000')
})
