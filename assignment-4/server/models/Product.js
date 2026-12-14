const mongoose = require('mongoose');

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

module.exports = mongoose.model('Product', productSchema);