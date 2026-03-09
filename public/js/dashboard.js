document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('token');
    const status = document.getElementById('status');
    const logoutBtn = document.getElementById('logout');


    if (!token) {
        window.location.href = '/login.html';
        return;
    }

    try {
        const res = await fetch('/api/me', {
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${token}`
            }
        });

        if (res.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login.html';
            return;
        }

        const user = await res.json();

        console.log('Usuario recibido:', user); 


        if (status) {
            const nombre = user.nombre ?? 'Usuario';
            status.textContent = `Bienvenido, ${nombre}`;
        }

            // intentar obtener contador de requisiciones (si existe la API)
            try {
                const resReq = await fetch('/api/requisiciones', {
                    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` }
                });
                if (resReq.ok) {
                    const data = await resReq.json().catch(() => null);
                    const count = Array.isArray(data) ? data.length : (typeof data === 'number' ? data : 0);
                    const badge = document.getElementById('reqCount');
                    if (badge) badge.textContent = count || '';
                }
            } catch (e) {
                // no hacer nada si la API no existe
                console.debug('No se pudo obtener requisiciones:', e);
            }

    } catch (error) {
        console.error('Error cargando usuario:', error);
        localStorage.removeItem('token');
        window.location.href = '/login.html';
    }

  
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            try {
                await fetch('/api/logout', {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`
                    }
                });
            } finally {
                localStorage.removeItem('token');
                window.location.href = '/login.html';
            }
        });
    }
});