// Loaded on every page: cart state, header badge, mini cart, Add to Bag buttons
const CART_KEY = 'hb-cart';
const MAX_QTY = 4; // per product (midterm rule)

let cart = readCart(); // in memory: [{ id, qty }]

function readCart() {
    try {
        const saved = JSON.parse(localStorage.getItem(CART_KEY)) ?? [];
        return saved.filter(item => item.id && Number.isInteger(item.qty) && item.qty > 0);
    } catch {
        return [];
    }
}

function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateBadge();
    renderMiniCart();
}

const money = amount => `$${amount.toFixed(2)}`;
const esc = text => String(text ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const qtyOf = id => cart.find(item => item.id === id)?.qty ?? 0;

function setQty(id, qty) {
    const safeQty = Math.min(qty, MAX_QTY);
    if (safeQty <= 0) {
        cart = cart.filter(item => item.id !== id);
    } else if (qtyOf(id)) {
        cart = cart.map(item => item.id === id ? { ...item, qty: safeQty } : item);
    } else {
        cart = [...cart, { id, qty: safeQty }];
    }
    saveCart();
}

function updateBadge() {
    const badge = document.getElementById('cartBadge');
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    badge.textContent = count;
    badge.hidden = count === 0;
}

// get products from express. used in all other js files. 
async function loadProducts() {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);//only sees network failure. 500 or 401 still are "ok"
    return response.json();
}

// MINI CART - FROM MIDTERM.
const bagLink = document.querySelector('.fa-bag-shopping').closest('a');
document.getElementById('miniCart')?.remove(); // drop any old copy in the HTML

let cartWrap = bagLink.closest('.cart-wrap');
if (!cartWrap) {
    cartWrap = document.createElement('div');
    cartWrap.className = 'cart-wrap';
    bagLink.before(cartWrap);
    cartWrap.append(bagLink);
}
bagLink.classList.add('cart-link');
if (!document.getElementById('cartBadge')) {
    bagLink.insertAdjacentHTML('beforeend', '<span id="cartBadge" class="cart-badge" hidden>0</span>');
}

cartWrap.insertAdjacentHTML('beforeend', `
    <div id="miniCart" class="mini-cart" hidden>
        <h4>Your bag</h4>
        <ul></ul>
        <p class="cart-total">Total: <strong></strong></p>
        <a href="/checkout.html" class="cart-checkout">CHECKOUT</a>
        <a href="/cart.html" style="display:block; margin-top:8px; text-align:center; color:#000; text-decoration:underline">View / edit bag</a>
    </div>`);

const miniCart = document.getElementById('miniCart');
let miniProducts = [];

function renderMiniCart() {
    const lines = cart
        .map(({ id, qty }) => {
            const product = miniProducts.find(p => p.id === id);
            return product && { ...product, qty };
        })
        .filter(Boolean);

    miniCart.querySelector('ul').innerHTML = lines.length
        ? lines.map(({ id, name, price, qty }) => `
            <li>
                <span class="item-name">${esc(name)} × ${qty}</span>
                <span>${money(price * qty)}</span>
                <button type="button" class="remove-btn" data-mini-remove="${id}">Remove</button>
            </li>`).join('')
        : '<li>Your bag is empty.</li>';

    const total = lines.reduce((sum, { price, qty }) => sum + price * qty, 0);
    miniCart.querySelector('.cart-total strong').textContent = money(total);
}

bagLink.addEventListener('click', event => {
    event.preventDefault();
    miniCart.hidden = !miniCart.hidden;
});

miniCart.addEventListener('click', event => {
    const button = event.target.closest('[data-mini-remove]');
    if (!button) return;
    setQty(button.dataset.miniRemove, 0);
    if (typeof renderCart === 'function') renderCart(); // keeps cart.html in step
});


loadProducts()
    .then(products => {
        miniProducts = products;
        renderMiniCart();
    })
    .catch(error => console.error(error));

// Account icon goes to the login page
const accountLink = document.querySelector('[aria-label="Account"]');
if (accountLink) accountLink.href = '/login.html';

// If logged in, show who it is next to the icon, with a log out link
const savedToken = localStorage.getItem('hb-token');
if (savedToken && accountLink) {
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${savedToken}` } })
        .then(response => {
            if (response.status === 401) { // token expired or invalid
                localStorage.removeItem('hb-token');
                localStorage.removeItem('hb-user');
                return;
            }
            const label = document.createElement('a');
            label.href = '#';
            label.className = 'd-none d-md-inline';
            label.style.cssText = 'font-size:16px; font-weight:700; white-space:nowrap';
            label.textContent = `HI, ${localStorage.getItem('hb-user')} | LOG OUT`.toUpperCase();
            label.addEventListener('click', event => {
                event.preventDefault();
                localStorage.removeItem('hb-token');
                localStorage.removeItem('hb-user');
                location.href = '/';
            });
            accountLink.after(label);
        })
        .catch(() => {}); // server off: just skip the label
}

// One listener handles every button, including cards created later from JSON
document.addEventListener('click', event => {
    // - / + on the product pages
    const step = event.target.closest('.bp-qty button');
    if (step) {
        const output = step.parentElement.querySelector('span');
        const change = step === step.parentElement.firstElementChild ? -1 : 1;
        output.textContent = Math.min(MAX_QTY, Math.max(1, Number(output.textContent) + change));
        return;
    }

    const button = event.target.closest('[data-add]');
    if (!button) return;

    const id = button.dataset.add;
    const picker = button.matches('.bp-buy .bp-add')
        ? button.parentElement.querySelector('.bp-qty span')
        : null;
    const amount = picker ? Number(picker.textContent) : 1;
    const full = qtyOf(id) >= MAX_QTY;

    if (!full) setQty(id, qtyOf(id) + amount);

    button.dataset.label ??= button.textContent;
    button.textContent = full ? `LIMIT ${MAX_QTY} REACHED` : 'ADDED ✓';
    setTimeout(() => { button.textContent = button.dataset.label; }, 1000);
});

// Collapse the header on scroll
const header = document.querySelector('.top-header');
window.addEventListener('scroll', () => {
    if (window.scrollY > 120) header.classList.add('scrolled');
    else if (window.scrollY < 20) header.classList.remove('scrolled');
});

// Also refresh when returning with the browser's Back button
window.addEventListener('pageshow', () => {
    cart = readCart();
    updateBadge();
    renderMiniCart();
});

updateBadge();