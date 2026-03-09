document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/login.html';
        return;
    }

    const status = document.getElementById('status');
    const tbody = document.querySelector('#usersTable tbody');
    const refreshBtn = document.getElementById('refreshBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const search = document.getElementById('search');

    let users = [];

    const normalize = (str) => (str ?? '').toString().toLowerCase().trim();
    const firstOrSelf = (x) => Array.isArray(x) ? (x[0] ?? null) : x;

    function render(list) {
        tbody.innerHTML = '';

        if (!list.length) {
            status.textContent = 'No hay usuarios para mostrar';
            return;
        }

        status.textContent = `Usuarios ${list.length}`;

        for (const u of list) {
            const rolName = u.rol?.nombre ?? '';
            const empName = u.departamento?.nombre ?? '';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${u.id_usuario ?? ''}</td>
                <td>${u.nombre ?? ''}</td>
                <td>${rolName}</td>
                <td>${empName}</td>
                <td>
                    <div class="actions">
                        <button class="btn btn-small" data-action="edit" data-id="${u.id_usuario}">Editar</button>
                        <button class="btn btn-small" data-action="encrypt" data-id="${u.id_usuario}">Encriptar</button>
                        <button class="btn btn-small btn-danger" data-action="delete" data-id="${u.id_usuario}">Eliminar</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        }
    }

    async function fetchUsers() {
        status.textContent = 'Cargando usuarios...';
        tbody.innerHTML = '';

        try {
            const res = await fetch('/api/usuarios', {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + token
                }
            });
            
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                status.textContent = data.message ||
                 'No se pueden cargar los usuarios';
                if  (res.status === 401) {
                    localStorage.removeItem('token');
                    window.location.href = '/login.html';
                }
                return;
            }

            users = Array.isArray(data) ? data : [];
            render(users);
        } catch (err) {
            status.textContent = 'Error' + err.message;
        }
    }

    search.addEventListener('input', () => {
        const q = normalize(search.value);
        if (!q) return render(users);

        const filtered = users.filter(u => {
            const rol = normalize(u.rol?.nombre);
            const usuario = normalize(u.nombre);
            const emp = normalize(u.departamento?.nombre);

            return usuario.includes(q) || rol.includes(q) || emp.includes(q);
        });
        render(filtered);
    });

    tbody.addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;

        const action = btn.dataset.action;
        const id = btn.dataset.id;

        if (action === 'edit') {
            window.location.href = `/usuarios-form.html?id=${id}`;
            return;
        }

        if (action === 'encrypt') {
            // Rehash / update password flow
            const nueva = prompt('Escribe la nueva contraseña para este usuario:');
            if (nueva === null) return;
            if (nueva.trim().length < 6) {
                alert('La contraseña debe tener al menos 6 caracteres');
                return;
            }

            try {
                const res = await fetch(`/api/usuarios/${id}/rehash`, {
                    method: 'POST',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + token
                    },
                    body: JSON.stringify({ password: nueva.trim() })
                });

                const data = await res.json().catch(() => ({}));

                if (!res.ok) {
                    alert(data.message || 'No se pudo actualizar la contraseña.');
                    return;
                }
                alert('Contraseña hasheada correctamente.');
                await fetchUsers();
            } catch (err) {
                alert('Error' + err.message);
            }
            return;
        }
        if (action === 'delete') {
            const ok = confirm('¿Seguro que deseas eliminar este usuario?');
            if (!ok) return;

            try {
                const res = await fetch(`/api/usuarios/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': 'Bearer ' + token
                    }
                });

                if (res.status === 204) {
                    await fetchUsers();
                    return;
                }

                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    alert(data.message || 'No se pudo eliminar el usuario.');
                    await fetchUsers();
                    return;
                }

                await fetchUsers();
            } catch (err) {
                alert('Error' + err.message);
            }
            return;
        }
    });

    refreshBtn.addEventListener('click', fetchUsers);
    logoutBtn.addEventListener('click', async () => {
        try {
            await fetch('/api/logout', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + token}
            });
        } catch (_) {}

        localStorage.removeItem('token');
        window.location.href = '/login.html';
    });

    fetchUsers();
})






