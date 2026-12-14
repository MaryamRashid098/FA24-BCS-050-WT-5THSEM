// checkout.html: regular-expression validation
const form = document.querySelector('.checkout-form');
const statusText = document.getElementById('orderStatus');
const dateInput = document.getElementById('date');

const patterns = {
    fullname: /^[A-Za-z][A-Za-z .'-]{2,49}$/,
    email: /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/,
    phone: /^03\d{2}-\d{7}$/,
    address: /^(?=.*[A-Za-z])[A-Za-z0-9 ,.#\/-]{5,100}$/
};
const fields = [...form.querySelectorAll('input, select')];

// Delivery window: tomorrow up to 60 days ahead
const daysFromNow = days => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toLocaleDateString('en-CA'); // YYYY-MM-DD
};
dateInput.min = daysFromNow(1);
dateInput.max = daysFromNow(60);
dateInput.nextElementSibling.textContent = `Pick a date from ${dateInput.min} to ${dateInput.max}.`;

function validate(field) {
    const value = field.value.trim();
    const pattern = patterns[field.id];
    const valid = pattern
        ? pattern.test(value)
        : value !== '' && field.validity.valid; // city and date

    field.closest('.field').classList.toggle('invalid', !valid);
    field.setAttribute('aria-invalid', String(!valid));
    return valid;
}

fields.forEach(field => {
    field.addEventListener('blur', () => validate(field));
    field.addEventListener('input', () => {
        if (field.closest('.field').classList.contains('invalid')) validate(field);
    });
});

form.addEventListener('submit', event => {
    event.preventDefault(); // no backend yet
    statusText.textContent = '';

    const invalid = fields.filter(field => !validate(field));
    if (invalid.length) {
        invalid[0].focus();
        return;
    }
    if (cart.length === 0) {
        statusText.textContent = 'Your bag is empty. Add a product first.';
        return;
    }

    cart = [];
    saveCart();
    form.reset();
    statusText.textContent = 'Order placed. Thank you!';
});