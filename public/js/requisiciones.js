document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('token');
    if (!token) { window.location.href = '/login.html'; return; }

    const status = document.getElementById('status');
    const tbody = document.querySelector('#reqTable tbody');
    const refreshBtn = document.getElementById('refreshBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const search = document.getElementById('search');

    let items = [];

    const estadoBadge = (estado) => {
        const colors = { pendiente: '#f59e0b', aprobada: '#10b981', rechazada: '#ef4444', completada: '#6366f1' };
        const color = colors[estado] || '#6b7280';
        return `<span style="background:${color};color:#fff;padding:3px 10px;border-radius:8px;font-size:12px;font-weight:700">${estado}</span>`;
    };

    function render(list) {
        tbody.innerHTML = '';
        if (!list.length) { status.textContent = 'No hay requisiciones'; return; }
        status.textContent = `Requisiciones: ${list.length}`;
        for (const r of list) {
            const id = r.id_solicitud ?? r.id ?? '';
            const folio = r.folio ?? '';
            const fecha = r.fecha ?? '';
            const usuario = r.usuario?.nombre ?? '';
            const depto = r.usuario?.departamento?.nombre ?? '';
            const motivo = r.motivo ?? '';
            const estado = r.estado ?? 'pendiente';
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${id}</td>
                <td>${folio}</td>
                <td>${fecha}</td>
                <td>${usuario}</td>
                <td>${depto}</td>
                <td>${motivo}</td>
                <td>${estadoBadge(estado)}</td>
                <td>
                    <div class="actions">
                        <button class="btn btn-small" data-action="edit" data-id="${id}">Editar</button>
                        <button class="btn btn-small btn-danger" data-action="delete" data-id="${id}">Eliminar</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        }
    }

    async function fetchItems() {
        status.textContent = 'Cargando requisiciones...';
        tbody.innerHTML = '';
        try {
            const res = await fetch('/api/requisiciones', { headers: { 'Accept': 'application/json', 'Authorization': 'Bearer ' + token } });
            if (!res.ok) { status.textContent = 'Error cargando requisiciones'; return; }
            const data = await res.json().catch(() => []);
            items = Array.isArray(data) ? data : [];
            render(items);
        } catch (err) { status.textContent = 'Error ' + err.message; }
    }

    search.addEventListener('input', () => {
        const q = (search.value || '').toLowerCase().trim();
        if (!q) return render(items);
        const filtered = items.filter(r => {
            const folio = (r.folio || '').toLowerCase();
            const motivo = (r.motivo || '').toLowerCase();
            const usuario = (r.usuario?.nombre || '').toLowerCase();
            const depto = (r.usuario?.departamento?.nombre || '').toLowerCase();
            const estado = (r.estado || '').toLowerCase();
            return folio.includes(q) || motivo.includes(q) || usuario.includes(q) || depto.includes(q) || estado.includes(q);
        });
        render(filtered);
    });

    tbody.addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-action]'); if (!btn) return;
        const action = btn.dataset.action;
        const id = btn.dataset.id;

        if (action === 'edit') {
            window.location.href = `/requisiciones-form.html?id=${id}`;
            return;
        }

        if (action === 'delete') {
            if (!confirm('¿Eliminar esta requisición?')) return;
            btn.disabled = true;
            try {
                const res = await fetch(`/api/requisiciones/${id}`, { method: 'DELETE', headers: { 'Accept':'application/json', 'Authorization':'Bearer '+token } });
                if (res.ok) { await fetchItems(); return; }
                const body = await res.json().catch(() => ({}));
                alert(body.message || 'No se pudo eliminar');
                await fetchItems();
            } catch (err) {
                alert('Error: ' + (err.message || err));
            } finally { btn.disabled = false; }
        }
    });

    refreshBtn.addEventListener('click', fetchItems);
    if (logoutBtn) logoutBtn.addEventListener('click', async () => {
        try { await fetch('/api/logout', { method: 'POST', headers: { 'Accept':'application/json','Authorization':'Bearer '+token } }); } catch(_){}
        localStorage.removeItem('token'); window.location.href='/login.html';
    });

    fetchItems();
});