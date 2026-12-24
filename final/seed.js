require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const Product = require('./models/Product');
const base = require('./products.json');
const { P } = require('./config');

// category, description, stock for each product in products.json
const info = {
    'palette': ['Cheeks', 'Four-shade powder bronzer palette for buildable bronze and contour. 7.5g', 10],
    'brush': ['Brushes', 'Dual-ended brush to apply and blend bronzer and contour.', 3],
    'easy-bake-duo': ['Face', 'Setting powder duo for a smooth, snatched finish.', 10],
    'pressed-powder': ['Face', 'Finely milled pressed powder that sets makeup and blurs shine.', 2],
    'duo-kit': ['Kits', 'Bronzer and contour essentials for an easy sculpted look.', 10],
    'sunkissed-kit': ['Kits', 'Everything for a warm, sun-kissed finish in one kit.', 10],
    'blush-kit': ['Kits', 'Bronzer, blush and brush for a complete cheek look.', 0],
    'lip-cheek-kit': ['Kits', 'Matching nude shades for lips and cheeks.', 10]
};

// exactly P products (repeats get a number if P is larger than the list)
const products = Array.from({ length: P }, (_, i) => {
    const item = base[i % base.length];
    const copy = Math.floor(i / base.length) + 1;
    const [category, description, stock] = info[item.id];
    return {
        ...item, category, description, stock,
        id: copy > 1 ? `${item.id}-${copy}` : item.id,
        name: copy > 1 ? `${item.name} ${copy}` : item.name
    };
});

async function seed() {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB');
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log(`Saved ${products.length} products`);
    await mongoose.disconnect();
}

seed().catch(error => {
    console.error('Seeding failed:', error.message);
    process.exit(1);
});