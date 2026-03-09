document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('token');
    if (!token) { window.location.href = '/login.html'; return; }

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    const form = document.getElementById('reqForm');
    const msg = document.getElementById('msg');

    // modo edición
    if (id) {
        document.getElementById('title').textContent = 'Editar Solicitud de Compra';
        try {
            const res = await fetch(`/api/requisiciones/${id}`, { headers: { Accept: 'application/json', Authorization: 'Bearer ' + token } });
            if (!res.ok) { msg.textContent = 'Error cargando requisición'; return; }
            const data = await res.json();
            document.getElementById('motivo').value = data.motivo || '';
            document.getElementById('estado').value = data.estado || 'borrador';
            document.getElementById('fecha').value = data.fecha || '';
        } catch (err) { msg.textContent = 'Error ' + err.message; }
    } else {
        // default: hoy
        document.getElementById('fecha').value = new Date().toISOString().slice(0, 10);
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        msg.textContent = '';

        const payload = {
            motivo: document.getElementById('motivo').value.trim(),
            estado: document.getElementById('estado').value,
            fecha: document.getElementById('fecha').value || null,
        };

        if (!payload.motivo) { msg.textContent = 'El motivo es obligatorio'; return; }

        const url = id ? `/api/requisiciones/${id}` : '/api/requisiciones';
        const method = id ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method,
                headers: { 'Accept':'application/json', 'Content-Type':'application/json', 'Authorization':'Bearer '+token },
                body: JSON.stringify(payload)
            });
            const body = await res.json().catch(() => null);
            if (!res.ok) { msg.textContent = body?.message || `Error (${res.status})`; return; }
            window.location.href = '/requisiciones.html';
        } catch (err) { msg.textContent = 'Error ' + err.message; }
    });

    // logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', async () => {
        try { await fetch('/api/logout', { method:'POST', headers:{ 'Accept':'application/json','Authorization':'Bearer '+token } }); } catch(_){}
        localStorage.removeItem('token'); window.location.href='/login.html';
    });
});