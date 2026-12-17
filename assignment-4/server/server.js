const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const Product = require('./models/Product');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = 3000;

// Custom middleware: log every request with its status code
app.use((req, res, next) => {
    res.on('finish', () => console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode}`));
    next();
});

app.use(express.json());

app.use(express.static(path.join(__dirname, '../client')));

// Register, login and check-who-am-I
app.use('/api/auth', authRoutes);

// All products
app.get('/api/products', async (req, res) => {
    const products = await Product.find();
    res.json(products);
});

// One product
app.get('/api/products/:id', async (req, res) => {
    const product = await Product.findOne({ id: req.params.id });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
});

// Catches errors (4xx = client's mistake, 500 = server's fault)
app.use((error, req, res, next) => {
    console.error(error);
    const status = error.status || 500;
    res.status(status).json({ error: status < 500 ? 'Bad request' : 'Something went wrong' });
});

mongoose.connect('mongodb://127.0.0.1:27017/hudabeauty')
    .then(() => app.listen(PORT, () => console.log(`Open http://localhost:${PORT}`)))
    .catch(error => console.error('Database connection failed:', error.message));
    