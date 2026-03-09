document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (!token) { window.location.href = '/login.html'; return; }

    const status = document.getElementById('status');
    const tbody = document.querySelector('#productsTable tbody');
    const refreshBtn = document.getElementById('refreshBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const search = document.getElementById('search');

    let products = [];

    function render(list) {
        tbody.innerHTML = '';
        if (!list.length) { status.textContent = 'No hay productos'; return; }
        status.textContent = `Productos ${list.length}`;
        for (const p of list) {
            const cat = p.id_categoria ?? '';
            const uni = p.id_unidad ?? '';
            const precio = p.precio_referencia ?? '';
            const desc = p.descripcion ?? '';
            // Determinar id real del producto (compatibilidad con distintas columnas)
            const pid = p.id ?? p.id_producto ?? p.ID ?? p.Id ?? null;
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${p.nombre ?? ''}</td>
                <td>${desc}</td>
                <td>${cat}</td>
                <td>${uni}</td>
                <td>${precio}</td>
                <td>
                    <div class="actions">
                        <button class="btn btn-small" data-action="edit" data-id="${pid}">Editar</button>
                        <button class="btn btn-small btn-danger" data-action="delete" data-id="${pid}">Eliminar</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        }
    }

    async function fetchProducts() {
        status.textContent = 'Cargando...';
        tbody.innerHTML = '';
        try {
            const res = await fetch('/api/productos', { headers: { 'Accept': 'application/json', 'Authorization': 'Bearer ' + token } });
            if (!res.ok) { status.textContent = 'Error cargando productos'; return; }
            const data = await res.json().catch(() => []);
            products = Array.isArray(data) ? data : [];
            render(products);
        } catch (err) { status.textContent = 'Error ' + err.message; }
    }

    search.addEventListener('input', () => {
        const q = (search.value || '').toLowerCase().trim();
        if (!q) return render(products);
        const filtered = products.filter(p => {
            const nombre = (p.nombre || '').toLowerCase();
            const desc = (p.descripcion || '').toLowerCase();
            const cat = (p.id_categoria || '').toString().toLowerCase();
            const uni = (p.id_unidad || '').toString().toLowerCase();
            return nombre.includes(q) || desc.includes(q) || cat.includes(q) || uni.includes(q);
        });
        render(filtered);
    });

    tbody.addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-action]'); if (!btn) return;
        const action = btn.dataset.action; const id = btn.dataset.id;

        if (action === 'edit') { window.location.href = `/productos-form.html?id=${id}`; return; }

        if (action === 'delete') {
            if (!confirm('Eliminar producto?')) return;
            const btnEl = btn;
            btnEl.disabled = true;
            try {
                const res = await fetch(`/api/productos/${id}`, { method: 'DELETE', headers: { 'Accept':'application/json', 'Authorization':'Bearer '+token } });
                if (res.status === 204 || res.status === 200) {
                    // si retorna 200 con mensaje o 204, refrescar lista
                    await fetchProducts();
                    return;
                }

                const body = await res.json().catch(() => ({}));
                alert(body.message || `No se pudo eliminar (status ${res.status})`);
                await fetchProducts();
            } catch (err) {
                alert('Error: ' + (err.message || err));
            } finally {
                btnEl.disabled = false;
            }
        }
    });

    refreshBtn.addEventListener('click', fetchProducts);
    logoutBtn.addEventListener('click', async () => { try { await fetch('/api/logout', { method: 'POST', headers: { 'Accept':'application/json', 'Authorization':'Bearer '+token } }); } catch(_){} localStorage.removeItem('token'); window.location.href='/login.html'; });

    fetchProducts();
});
