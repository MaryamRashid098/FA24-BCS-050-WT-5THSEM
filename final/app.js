require('dotenv').config({ quiet: true });
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.locals.imageUrl = src => (!src || src.startsWith('http') || src.startsWith('/') ? src : `/${src}`);

app.use((req, res, next) => {
    res.on('finish', () => console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode}`));
    next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(require('express-session')({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax' }
}));
app.use(require('connect-flash')());
app.use((req, res, next) => {
    res.locals.isAdmin = req.session.isAdmin === true;
    next();
});
app.use('/admin', require('./routes/admin'));
app.use('/', require('./routes/shop'));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/api'));

// [ERRORS]
app.use((req, res) => res.status(404).render('404', { title: 'Not found', heading: 'Page not found' }));

app.use((error, req, res, next) => {
    console.error(error);
    if (res.headersSent) return next(error);
    if (req.originalUrl.startsWith('/api')) return res.status(error.status || 500).json({ error: 'Something went wrong' });
    res.status(500).render('500', { title: 'Error' });
});

// [CONNECT]
if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is missing. Copy .env.example to .env');
    process.exit(1);
}
mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
        console.log('Connected to MongoDB');
        app.listen(PORT, () => console.log(`Open http://localhost:${PORT}`));
    })
    .catch(error => {
        console.error('Could not connect to MongoDB. Check that it is running and MONGO_URI is correct:', error.message);
        process.exit(1);
    });