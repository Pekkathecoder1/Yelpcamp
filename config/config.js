if (process.env.NODE_ENV !== "production") {
    require('dotenv').config();
}

module.exports = {
    MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/yelp-camp',
    JWT_SECRET: process.env.JWT_SECRET || 'fallback_secret_for_development'
};
