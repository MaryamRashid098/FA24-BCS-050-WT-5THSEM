// Loaded on every page: cart state, header badge, Add to Bag buttons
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
}

const money = amount => `$${amount.toFixed(2)}`;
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

async function loadProducts() {
    const response = await fetch('products.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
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

// Collapse the header on scroll (style.css already has the .scrolled styles)
const header = document.querySelector('.top-header');
window.addEventListener('scroll', () => {
    if (window.scrollY > 120) header.classList.add('scrolled');
    else if (window.scrollY < 20) header.classList.remove('scrolled');
});

// Also refresh when returning with the browser's Back button
window.addEventListener('pageshow', () => {
    cart = readCart();
    updateBadge();
});

updateBadge();