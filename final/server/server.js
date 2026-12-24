const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const Product = require('./models/Product'); //it gets the Model directly. So Product.find() works straight away.
const authRoutes = require('./routes/auth');

const app = express();
const PORT = 3000;

// Custom middleware: log EVERY request with its status code
app.use((req, res, next) => {
    // when response is sent, then run this function i.e print this on screen
    res.on('finish', () => console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode}`)); 
    next();  //pass the request to the next middleware or route
});

// converting json text (jo client ko chahiye) to javascript object and put in req.body 
app.use(express.json());

app.use(express.static(path.join(__dirname, '../client')));

// Register, login and check-who-am-I
app.use('/api/auth', authRoutes);

// All products
//If someone sends a GET request to the URL /api/products, fetch all products from MongoDB and send them back as JSON."
app.get('/api/products', async (req, res) => {
    const products = await Product.find();
    res.json(products); // make json object and send to browser. fetch(/api/products) in client gets this 
});

// One product
app.get('/api/products/:id', async (req, res) => { //id is a placeholder
    const product = await Product.findOne({ id: req.params.id });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product); 
});

// Catches errors (4xx = client's mistake, 500 = server's fault)
app.use((error, req, res, next) => {
    console.error(error);
    const status = error.status || 500; //Check if the error already has a number code. If it doesn't, default (||) to 500 (which means "The server messed up").
    res.status(status).json({ error: status < 500 ? 'Bad request' : 'Something went wrong' });
});

mongoose.connect('mongodb://127.0.0.1:27017/hudabeauty')
    .then(() => app.listen(PORT, () => console.log(`Open http://localhost:${PORT}`)))
    .catch(error => console.error('Database connection failed:', error.message));
