const express = require('express');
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

router.get('/products', (req, res) => res.render('admin/products', { title: 'Admin', products: [], message: null }));

module.exports = router;