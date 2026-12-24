const mongoose = require('mongoose');

// productSchema is an object of class Schema. 
const productSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    section: String,
    name: { type: String, required: true },
    price: { type: Number, required: true },
    oldPrice: Number,
    value: Number,
    savePill: String,
    image: String,
    link: String,
    badge: String,
    rating: Number,
    reviews: Number,
    swatches: [String]
});


// build product database tool
const Product = mongoose.model('Product', productSchema);
// put it in module's exports so other files get this when they require this file 
module.exports = Product 