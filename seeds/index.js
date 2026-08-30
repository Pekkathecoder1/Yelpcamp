if (process.env.NODE_ENV !== "production") {
    require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
}
const mongoose = require('mongoose');
const cities = require('./cities');
const { places, descriptors } = require('./seedHelpers');
const Campground = require('../models/campground');

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB Atlas for seeding');
    })
    .catch((err) => {
        console.log('Error connecting to MongoDB Atlas', err);
    });


const sample = array => array[Math.floor(Math.random() * array.length)];

const seedDB = async () => {

    await Campground.deleteMany({});

    for (let i = 0; i < 20; i++) {
        const random1000 = Math.floor(Math.random() * 1000);
        const price = Math.floor(Math.random() * 20) + 10;

        const camp = new Campground({
            location: `${cities[random1000].city}, ${cities[random1000].state}`,
            title: `${sample(descriptors)} ${sample(places)}`,
            image: `https://picsum.photos/seed/${i}/600/400`,
            description: 'Lorem ipsum dolor sit amet consectetur adipisicing elit. Distinctio error, inventore at reiciendis aspernatur ad dolorum nesciunt minima voluptatem sit.',
            price: price,
            geometry: {
                type: 'Point',
                coordinates: [
                    cities[random1000].longitude,
                    cities[random1000].latitude
                ]
            }
        });

        await camp.save();
    }
};

// Run the seed function and close the connection afterwards
seedDB().then(() => {
    console.log("Seeding completed successfully!");
    mongoose.connection.close();
});
