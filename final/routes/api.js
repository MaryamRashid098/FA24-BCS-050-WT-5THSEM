const express = require('express');
const Product = require('../models/Product');
const router = express.Router();

router.get('/', async (req, res) => res.json(await Product.find()));

router.get('/:id', async (req, res) => {
    const product = await Product.findOne({ id: req.params.id });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
});

module.exports = router;