const mongoose = require('mongoose');

const CATEGORIES = ['Face', 'Cheeks', 'Brushes', 'Kits'];

const productSchema = new mongoose.Schema({
    // short id used by your cart
    id: { type: String, unique: true, default: function () { return this._id.toString(); } },
    name: { type: String, required: [true, 'Name is required'], trim: true },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be below 0'] },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: { values: CATEGORIES, message: 'Choose a valid category' }
    },
    image: String,
    description: String,
    stock: { type: Number, default: 10, min: [0, 'Stock cannot be below 0'] },
    section: String,
    oldPrice: Number,
    value: Number,
    savePill: String,
    badge: String,
    rating: Number,
    reviews: Number,
    swatches: [String]
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);
Product.CATEGORIES = CATEGORIES;
module.exports = Product;