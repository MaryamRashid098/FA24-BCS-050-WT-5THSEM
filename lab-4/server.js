const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = 3000;
const MONGO_URI = 'mongodb://127.0.0.1:27017/lab4';

const Product = mongoose.model('Product', new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true }
}));

const seed = [
  { name: 'Matte Lipstick', price: 450 },
  { name: 'Liquid Foundation', price: 3200 },
  { name: 'Eyeshadow Palette', price: 2000 },
  { name: 'Mascara', price: 600 },
  { name: 'Setting Spray', price: 1200 }
];

app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find({}, '-__v');
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch products' });
  }
});

app.use(express.static(path.join(__dirname, 'public')));

async function start() {
  await mongoose.connect(MONGO_URI);
  if (await Product.countDocuments() === 0) {
    await Product.insertMany(seed);
  }
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}

start().catch(err => console.error('Startup failed:', err.message));