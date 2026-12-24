const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { S, L } = require('../config');
const router = express.Router();

const notFound = res => res.status(404).render('404', { title: 'Not found', heading: 'Product not found' });

// stops characters like ( or * being read as regex
const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SORTS = {
    newest: { createdAt: -1, _id: -1 },
    price_asc: { price: 1, _id: 1 },
    price_desc: { price: -1, _id: 1 }
};

router.get('/', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const sort = Object.hasOwn(SORTS, req.query.sort) ? req.query.sort : 'newest';

    const filter = {};
    if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
    if (category) filter.category = category;

    const [total, all, categories] = await Promise.all([
        Product.countDocuments(filter),
        Product.countDocuments(),
        Product.distinct('category')
    ]);

    const pages = Math.max(1, Math.ceil(total / S));
    let page = Number(req.query.page);
    if (!Number.isInteger(page) || page < 1) page = 1;
    if (page > pages) page = pages;

    const products = await Product.find(filter).sort(SORTS[sort]).skip((page - 1) * S).limit(S);

    // builds a page link that keeps q, category and sort
    const pageLink = n => '/?' + new URLSearchParams({ q, category, sort, page: n });

    res.render('index', { products, L, q, category, sort, categories, total, all, page, pages, pageLink });
});

router.get('/products/:id', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const product = await Product.findById(req.params.id);
    if (!product) return notFound(res);
    res.render('product', { product, title: `${product.name} | Huda Beauty` });
});

router.get('/index.html', (req, res) => res.redirect('/'));

// your old product links still work
const oldPages = { '/product.html': 'palette', '/product-brush.html': 'brush' };
router.get(Object.keys(oldPages), async (req, res) => {
    const product = await Product.findOne({ id: oldPages[req.path] });
    if (!product) return notFound(res);
    res.redirect(`/products/${product._id}`);
});

module.exports = router;