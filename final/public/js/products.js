// Home page: build both product grids from products.json
function swatchHTML(swatch) {
    if (swatch === '+') return '<span class="sw sw-more">+</span>';
    if (swatch.startsWith('#')) return `<span class="sw" style="background:${swatch}"></span>`;
    return `<img class="sw" src="${swatch}" alt="">`;
}

function priceHTML({ price, oldPrice, value }) {
    if (oldPrice) {
        return `${money(price)} <s>${money(oldPrice)}</s> <span class="save-amt">Save ${money(oldPrice - price)}</span>`;
    }
    if (value) return `${money(price)} <span class="save-amt">Value of ${money(value)}</span>`;
    return money(price);
}

function cardHTML(product) {
    const { id, name, image, link, badge, savePill, swatches = [], rating, reviews } = product;
    return `
        <div class="col">
            <article class="p-card">
                <span class="p-badge">${badge}</span>
                <a href="${link}" class="p-img"><img src="${image}" alt="${name}"></a>
                ${savePill ? `<span class="save-pill">${savePill}</span>` : ''}
                <h3 class="p-title"><a href="${link}">${name}</a></h3>
                <p class="p-price">${priceHTML(product)}</p>
                ${swatches.length ? `<div class="p-swatches">${swatches.map(swatchHTML).join('')}</div>` : ''}
                <p class="p-rating"><span class="stars">★★★★★</span> ${rating.toFixed(1)} (${reviews})</p>
                <button type="button" class="p-btn" data-add="${id}">ADD TO BAG</button>
            </article>
        </div>`;
}

async function renderGrids() {
    const newGrid = document.getElementById('newGrid');
    const kitGrid = document.getElementById('kitGrid');
    try {
        const products = await loadProducts();
        const gridFor = section => products
            .filter(product => product.section === section)
            .map(cardHTML)
            .join('');
        newGrid.innerHTML = gridFor('new');
        kitGrid.innerHTML = gridFor('kits');
    } catch (error) {
        newGrid.innerHTML = '<p>Could not load products. Please refresh the page.</p>';
        console.error(error);
    }
}

renderGrids();