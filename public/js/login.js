document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');

    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const correoInput = document.getElementById('correo');
        const contrasenaInput = document.getElementById('contrasena');

        if (!correoInput || !contrasenaInput) return;

        const correo = correoInput.value.trim();
        const password = contrasenaInput.value;

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ correo, password })
            });

            const data = await res.json();

            if (!res.ok || !data.token) return;

            localStorage.setItem('token', data.token);

          
            window.location.href = '/dashboard.html';

        } catch (err) {
            console.error(err);
        }
    });
});