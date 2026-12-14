const mongoose = require('mongoose');
const Product = require('./models/Product');
const products = require('./products.json');

async function seed() {
    await mongoose.connect('mongodb://127.0.0.1:27017/hudabeauty'); // database on your PC
    await Product.deleteMany({});        // clear old copies
    await Product.insertMany(products);  // add all products
    console.log(`Saved ${products.length} products`);
    await mongoose.disconnect();
}

seed().catch(error => {
    console.error(error.message);
    process.exit(1);
});