const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const requireAdmin = require('../middleware/admin');
const router = express.Router();

router.get('/login', (req, res) => {
    res.render('admin/login', { title: 'Admin login', error: req.flash('error')[0] });
});

router.post('/login', (req, res, next) => {
    const password = process.env.ADMIN_PASSWORD;
    if (!password || req.body?.password !== password) {
        return res.status(401).render('admin/login', { title: 'Admin login', error: 'Wrong password' });
    }
    req.session.regenerate(error => {
        if (error) return next(error);
        req.session.isAdmin = true;
        res.redirect('/admin/products');
    });
});

router.use(requireAdmin); // every route below needs login

router.post('/logout', (req, res, next) => {
    req.session.destroy(error => {
        if (error) return next(error);
        res.clearCookie('connect.sid');
        res.redirect('/admin/login');
    });
});

const notFound = res => res.status(404).render('404', { title: 'Not found', heading: 'Product not found' });

// only these fields can be set from the form
function readForm(body = {}) {
    const data = {};
    for (const key of ['name', 'price', 'category', 'image', 'description', 'stock']) data[key] = body[key] ?? '';
    if (data.stock === '') data.stock = 10;
    return data;
}

// returns a list of messages (empty if everything is valid)
async function validate(data) {
    try {
        await new Product(data).validate();
        return [];
    } catch (error) {
        if (error.name !== 'ValidationError') throw error;
        return Object.values(error.errors).map(e => e.name === 'CastError' ? `${e.path} must be a number` : e.message);
    }
}

const showForm = (res, options) => res.status(options.errors.length ? 422 : 200)
    .render('admin/form', { title: options.heading, categories: Product.CATEGORIES, ...options });

router.param('id', (req, res, next, id) => (mongoose.isValidObjectId(id) ? next() : notFound(res)));

router.get('/products', async (req, res) => {
    const products = await Product.find().sort({ createdAt: -1 });
    res.render('admin/products', { title: 'Admin', products, message: req.flash('success')[0] });
});

router.get('/products/new', (req, res) => {
    showForm(res, { heading: 'New product', action: '/admin/products', values: {}, errors: [] });
});

router.post('/products', async (req, res) => {
    const data = readForm(req.body);
    const errors = await validate(data);
    if (errors.length) return showForm(res, { heading: 'New product', action: '/admin/products', values: req.body, errors });
    await Product.create(data);
    req.flash('success', 'Product created');
    res.redirect('/admin/products');
});

router.get('/products/:id/edit', async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return notFound(res);
    showForm(res, { heading: 'Edit product', action: `/admin/products/${product._id}`, values: product, errors: [] });
});

router.post('/products/:id', async (req, res) => {
    const { id } = req.params;
    if (!(await Product.exists({ _id: id }))) return notFound(res);
    const data = readForm(req.body);
    const errors = await validate(data);
    if (errors.length) return showForm(res, { heading: 'Edit product', action: `/admin/products/${id}`, values: req.body, errors });
    await Product.findByIdAndUpdate(id, data, { runValidators: true });
    req.flash('success', 'Product updated');
    res.redirect('/admin/products');
});

router.post('/products/:id/delete', async (req, res) => {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return notFound(res);
    req.flash('success', 'Product deleted');
    res.redirect('/admin/products');
});

module.exports = router;