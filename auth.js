document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm') || document.getElementById('registerForm');
    if (!form) return;

    const isRegister = form.id === 'registerForm';
    const message = document.getElementById('auth-message');
    form.addEventListener('submit', async event => {
        event.preventDefault();
        const button = form.querySelector('button[type="submit"]');
        button.disabled = true;
        message.textContent = '';
        const payload = isRegister
            ? {
                email: document.getElementById('regEmail').value,
                password: document.getElementById('regPassword').value
            }
            : {
                email: document.getElementById('email').value,
                password: document.getElementById('password').value
            };

        try {
            const response = await fetch(`/api/auth/${isRegister ? 'register' : 'login'}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'Unable to sign in');

            const returnTo = new URLSearchParams(location.search).get('returnTo');
            location.assign(returnTo?.startsWith('/') && !returnTo.startsWith('//')
                ? returnTo
                : 'profile.html');
        } catch (error) {
            message.textContent = error.message || 'The request could not be completed';
        } finally {
            button.disabled = false;
        }
    });
});
