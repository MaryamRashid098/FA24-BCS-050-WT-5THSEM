const express = require('express');
const router = express.Router();

router.get('/', (req, res) => res.render('index'));
router.get('/products/:id', (req, res) => res.render('product'));
router.get('/index.html', (req, res) => res.redirect('/'));
router.get('/product.html', (req, res) => res.redirect('/products/palette'));

module.exports = router;