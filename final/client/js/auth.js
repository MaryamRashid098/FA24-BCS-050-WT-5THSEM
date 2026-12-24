const authForm = document.getElementById('authForm');
const authMessage = document.getElementById('authMessage');
const mode = authForm.dataset.mode; // "login" or "register"

authForm.addEventListener('submit', async event => {
    event.preventDefault(); // stop the normal page reload
    authMessage.textContent = '';

    const data = Object.fromEntries(new FormData(authForm)); // { email, password, ... }

    try {
        const response = await fetch(`/api/auth/${mode}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();

        if (!response.ok) {
            authMessage.textContent = result.error; // e.g. "Invalid email or password"
            return;
        }

        if (mode === 'register') {
            location.href = 'login.html?registered=1';
        } else {
            localStorage.setItem('hb-token', result.token); // proof we are logged in
            localStorage.setItem('hb-user', result.user.name);
            const next = new URLSearchParams(location.search).get('next');
            location.href = /^[a-z-]+\.html$/.test(next || '') ? next : 'index.html';
        }
    } catch {
        authMessage.textContent = 'Could not reach the server.';
    }
});

if (new URLSearchParams(location.search).has('registered')) {
    authMessage.textContent = 'Account created. Please log in.';
}