document.addEventListener('DOMContentLoaded', async () => {

const token = localStorage.getItem('token');
if (!token) {
    window.location.href = '/login.html';
    return;
}

const params = new URLSearchParams(window.location.search);
const id = params.get('id');

const form = document.getElementById('userForm');
const msg = document.getElementById('msg');

const rolSelect = document.getElementById('rol_id');
const deptSelect = document.getElementById('id_departamento');
const estadoSelect = document.getElementById('id_estado');
const correoInput = document.getElementById('correo');
const contrasenaInput = document.getElementById('contrasena');

async function loadRoles() {
    try {
        const res = await fetch('/api/roles', {
            headers: { Accept: 'application/json', Authorization: 'Bearer ' + token }
        });
        if (!res.ok) return;
        const list = await res.json();
        rolSelect.innerHTML = '<option value="">Seleccione rol</option>' + (Array.isArray(list) ? list.map(r => `<option value="${r.id_rol ?? r.id}">${r.nombre ?? r.name}</option>`).join('') : '');
    } catch (err) {
        console.error('loadRoles error', err);
    }
}

async function loadDepartamentos() {
    try {
        const res = await fetch('/api/departamentos', {
            headers: { Accept: 'application/json', Authorization: 'Bearer ' + token }
        });
        if (!res.ok) return;
        const list = await res.json();
        deptSelect.innerHTML = '<option value="">Seleccione departamento</option>' + (Array.isArray(list) ? list.map(d => `<option value="${d.id_departamento ?? d.id}">${d.nombre}</option>`).join('') : '');
    } catch (err) {
        console.error('loadDepartamentos error', err);
    }
}

async function loadEstados() {
    try {
        const res = await fetch('/api/estados', {
            headers: { Accept: 'application/json', Authorization: 'Bearer ' + token }
        });
        if (!res.ok) return;
        const list = await res.json();
        estadoSelect.innerHTML = '<option value="">Seleccione estado</option>' + (Array.isArray(list) ? list.map(s => `<option value="${s.id_estado ?? s.id}">${s.nombre}</option>`).join('') : '');
    } catch (err) {
        console.error('loadEstados error', err);
    }
}

await loadRoles();
await loadDepartamentos();
await loadEstados();

if (id) {
    document.getElementById('title').textContent = 'Editar Usuario';

    try {
        const res = await fetch(`/api/usuarios/${id}`, {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + token
            }
        });

        if (!res.ok) {
            const text = await res.text().catch(() => null);
            console.error('Fetch usuario failed', res.status, text);
            msg.textContent = `Error cargando usuario (${res.status})`;
        } else {
            const data = await res.json();
            document.getElementById('nombre').value = data.nombre ?? '';
            correoInput.value = data.correo ?? data.email ?? '';
            rolSelect.value = data.id_rol ?? data.idRol ?? '';
            deptSelect.value = data.id_departamento ?? data.idDepartamento ?? data.id ?? '';
            estadoSelect.value = data.id_estado ?? data.idEstado ?? '';
            // al editar, contraseña no es obligatoria
            contrasenaInput.removeAttribute('required');
        }
    } catch (err) {
        console.error('Error cargando usuario', err);
        msg.textContent = 'Error cargando usuario';
    }
} else {
    // nuevo usuario: contraseña obligatoria
    contrasenaInput.setAttribute('required', 'required');
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = '';

    const nombre = document.getElementById('nombre').value.trim();
    const correo = correoInput.value.trim();
    const rol_id = rolSelect.value;
    const id_departamento = deptSelect.value;
    const password = contrasenaInput.value;

    if (!nombre || !correo) {
        msg.textContent = 'Nombre y correo son obligatorios';
        return;
    }

    const payload = { nombre, correo, id_rol: rol_id, id_departamento };
    // añadir estado (si el select existe y tiene valor)
    if (estadoSelect && estadoSelect.value) payload.id_estado = estadoSelect.value;
    if (password) payload.password = password;

    const url = id ? `/api/usuarios/${id}` : `/api/usuarios`;
    const method = id ? 'PUT' : 'POST';

    try {
        const res = await fetch(url, {
            method: method,
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify(payload)
        });

        let body = null;
        try { body = await res.json(); } catch { body = null; }

        if (!res.ok) {
            console.error('Save failed', res.status, body);
            if (res.status === 422 && body && body.errors) {
                msg.textContent = Object.values(body.errors).flat().join(' ');
            } else {
                msg.textContent = body?.message || body?.error || `Error al guardar (${res.status})`;
            }
            return;
        }

        window.location.href = '/usuarios.html';
    } catch (err) {
        console.error('Submit error', err);
        msg.textContent = 'Error: ' + (err.message || err);
    }
});

});