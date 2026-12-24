# Huda Beauty Shop - Final

**Name:** Maryyam Rashid
**Roll number:** FA24-BCS-050
**Personal numbers:** P = 8, S = 4, L = 5

## How to run
1. Start MongoDB.
2. Copy `.env.example` to `.env` and set these variables:
   - `MONGO_URI` - MongoDB connection string
   - `JWT_SECRET` - secret for user login tokens
   - `SESSION_SECRET` - secret for admin sessions
   - `ADMIN_PASSWORD` - admin panel password
   - `PORT` - optional, default 3000
3. `npm install`
4. `npm run seed`
5. `npm start`, then open http://localhost:3000

## Routes
- `GET /` - home page with search, filter, sort and pagination
- `GET /products/:id` - product page
- `GET /index.html` - redirects to home
- `GET /product.html` - redirects to the palette product
- `GET /product-brush.html` - redirects to the brush product
- `GET /api/products` - all products as JSON
- `GET /api/products/:id` - one product as JSON
- `POST /api/auth/register` - register a user
- `POST /api/auth/login` - user login
- `GET /api/auth/me` - logged-in user
- `GET /admin/login` - admin login form
- `POST /admin/login` - check admin password
- `POST /admin/logout` - end admin session
- `GET /admin/products` - product table
- `GET /admin/products/new` - new product form
- `POST /admin/products` - create a product
- `GET /admin/products/:id/edit` - edit form
- `POST /admin/products/:id` - update a product
- `POST /admin/products/:id/delete` - delete a product

## Files changed
**Added**
- `app.js`, `config.js`, `.env.example`, `README.md`
- `routes/shop.js`, `routes/api.js`, `routes/admin.js`
- `middleware/admin.js`
- `views/index.ejs`, `views/product.ejs`, `views/404.ejs`, `views/500.ejs`
- `views/admin/login.ejs`, `views/admin/products.ejs`, `views/admin/form.ejs`
- `views/partials/`: `head.ejs`, `header.ejs`, `footer.ejs`, `grid.ejs`, `card.ejs`, `product-main.ejs`, `product-style.ejs`
- `views/partials/extras/`: `palette-thumbs.ejs`, `palette-shades.ejs`, `palette-side.ejs`, `palette-below.ejs`, `brush-thumbs.ejs`, `brush-shades.ejs`, `brush-side.ejs`, `brush-below.ejs`

**Changed**
- `models/Product.js`, `middleware/auth.js`, `seed.js`, `products.json`
- `package.json`, `package-lock.json`, `.gitignore`
- `public/js/cart.js`, `public/js/cart-page.js`

**Moved**
- `client/` to `public/`
- `server/` contents to the project root

**Removed**
- `server.js`, `index.html`, `product.html`, `product-brush.html`, `js/products.js`

## AI tools used
Claude (Anthropic)