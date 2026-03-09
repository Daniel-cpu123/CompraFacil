document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('token');
    if (!token) { window.location.href = '/login.html'; return; }

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    const form = document.getElementById('productForm');
    const msg = document.getElementById('msg');
    const nombre = document.getElementById('nombre');
    const descripcion = document.getElementById('descripcion');
    const precio_ref = document.getElementById('precio_referencia');
    const id_categoria = document.getElementById('id_categoria');
    const id_unidad = document.getElementById('id_unidad');

    // requisitos removed

    

    async function loadProduct() {
        if (!id) return;
        document.getElementById('title').textContent = 'Editar Producto';
        try {
            const res = await fetch(`/api/productos/${id}`, { headers: { Accept: 'application/json', Authorization: 'Bearer ' + token } });
            if (!res.ok) { msg.textContent = 'Error cargando producto'; return; }
            const data = await res.json();
            nombre.value = data.nombre || '';
            descripcion.value = data.descripcion || '';
            precio_ref.value = data.precio_referencia ?? '';
            id_categoria.value = data.id_categoria ?? '';
            id_unidad.value = data.id_unidad ?? '';
        } catch (err) { msg.textContent = 'Error ' + err.message; }
    }

    // Si estamos en modo editar, ocultar campos no editables y ajustar el submit
    // Ya no ocultamos campos en modo edición, todos editables
    function prepareEditMode() {
        const descWrap = document.getElementById('descripcionWrapper');
        const precioWrap = document.getElementById('precioWrapper');
        if (descWrap) descWrap.style.display = '';
        if (precioWrap) precioWrap.style.display = '';
    }

    // requisitos removed


    form.addEventListener('submit', async (e) => {
        e.preventDefault(); msg.textContent = '';
        let payload = {
            nombre: nombre.value.trim(),
            descripcion: descriptionSafe(descripcion.value),
            precio_referencia: precio_ref.value ? Number(precio_ref.value) : null,
            id_categoria: id_categoria.value ? Number(id_categoria.value) : null,
            id_unidad: id_unidad.value ? Number(id_unidad.value) : null,
        };
        const url = id ? `/api/productos/${id}` : '/api/productos';
        const method = id ? 'PUT' : 'POST';
        try {
            const res = await fetch(url, { method, headers: { 'Accept':'application/json','Content-Type':'application/json','Authorization':'Bearer '+token }, body: JSON.stringify(payload) });
            const body = await res.json().catch(()=>null);
            if (!res.ok) { msg.textContent = body?.message || `Error (${res.status})`; return; }
            window.location.href = '/productos.html';
        } catch (err) { msg.textContent = 'Error ' + err.message; }
    });

    // requisitos removed

    // requisitos removed

    prepareEditMode();
    await loadProduct();

    function descriptionSafe(v) {
        return (v || '').trim();
    }
});
