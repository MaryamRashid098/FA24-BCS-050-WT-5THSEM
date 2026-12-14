const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const Product = require('./models/Product');

const app = express();
const PORT = 3000;

// Middleware runs on every request before the answer is sent.
// This one is our custom logger.
app.use((req, res, next) => {
    res.on('finish', () => console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode}`));
    next(); // carry on to the next step
});

app.use(express.json()); // read JSON sent by the browser

// Show the website files from the client folder
app.use(express.static(path.join(__dirname, '../client')));

// GET all products. req = what was asked, res = our reply
app.get('/api/products', async (req, res) => {
    const products = await Product.find();
    res.json(products);
});

// GET one product. :id is a blank filled from the address
app.get('/api/products/:id', async (req, res) => {
    const product = await Product.findOne({ id: req.params.id });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
});

// Catches server errors (500 = server's fault)
app.use((error, req, res, next) => {
    console.error(error);
    res.status(error.status || 500).json({ error: 'Something went wrong' });
});

// Connect to the database first, then start listening
mongoose.connect('mongodb://127.0.0.1:27017/hudabeauty')
    .then(() => app.listen(PORT, () => console.log(`Open http://localhost:${PORT}`)))
    .catch(error => console.error('Database connection failed:', error.message));