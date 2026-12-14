// cart.html: list, change quantity, remove, running total
const list = document.getElementById('cartItems');
const totalText = document.getElementById('cartTotal');
const checkoutLink = document.getElementById('checkoutLink');
let catalogue = [];

function lineHTML({ id, name, image, price, qty }) {
    return `
        <li class="cart-row">
            <img src="${image}" alt="">
            <div class="cart-name">${name}<br><small>${money(price)} each</small></div>
            <div class="cart-qty">
                <button type="button" data-id="${id}" data-change="-1" aria-label="Decrease" ${qty <= 1 ? 'disabled' : ''}>−</button>
                <span>${qty}</span>
                <button type="button" data-id="${id}" data-change="1" aria-label="Increase" ${qty >= MAX_QTY ? 'disabled' : ''}>+</button>
            </div>
            <strong>${money(price * qty)}</strong>
            <button type="button" class="cart-remove" data-id="${id}" data-remove>Remove</button>
        </li>`;
}

function renderCart() {
    if (!catalogue.length) return; // products not loaded yet

    const lines = cart
        .map(({ id, qty }) => {
            const product = catalogue.find(p => p.id === id);
            return product && { ...product, qty };
        })
        .filter(Boolean);

    const total = lines.reduce((sum, { price, qty }) => sum + price * qty, 0);

    list.innerHTML = lines.length
        ? lines.map(lineHTML).join('')
        : '<li>Your bag is empty. <a href="index.html"><u>Continue shopping</u></a></li>';
    totalText.textContent = money(total);
    checkoutLink.hidden = lines.length === 0;
}

list.addEventListener('click', event => {
    const button = event.target.closest('button[data-id]');
    if (!button) return;
    const { id, change } = button.dataset;
    setQty(id, button.hasAttribute('data-remove') ? 0 : qtyOf(id) + Number(change));
    renderCart();
});

window.addEventListener('pageshow', renderCart);

loadProducts()
    .then(products => {
        catalogue = products;
        renderCart();
    })
    .catch(error => {
        list.innerHTML = '<li>Could not load your bag. Please refresh.</li>';
        console.error(error);
    });