if (process.env.NODE_ENV !== "production") {
    require('dotenv').config();
}

module.exports = {
    MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/yelp-camp',
    JWT_SECRET: process.env.JWT_SECRET || 'fallback_secret_for_development',
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_REFRESH_TOKEN: process.env.GOOGLE_REFRESH_TOKEN,
    GOOGLE_ACCESS_TOKEN: process.env.GOOGLE_ACCESS_TOKEN,
    GOOGLE_USER: process.env.GOOGLE_USER
};
