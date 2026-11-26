// ===== Mis matrículas: carga las matrículas del alumno con fetch =====
// Solo un alumno autenticado puede ver esta página (data-acceso="alumno").
// El id del usuario viene de la sesión del servidor; nunca se envía desde el cliente.

const avisoEl             = document.getElementById('aviso');
const estadoCargando      = document.getElementById('estado-cargando');
const estadoError         = document.getElementById('estado-error');
const contenidoMatriculas = document.getElementById('contenido-matriculas');

const sinActivas    = document.getElementById('sin-activas');
const tablaActivas  = document.getElementById('tabla-activas');
const filasActivas  = document.getElementById('filas-activas');

const sinCanceladas    = document.getElementById('sin-canceladas');
const tablaCanceladas  = document.getElementById('tabla-canceladas');
const filasCancel      = document.getElementById('filas-canceladas');

// Convierte 'AAAA-MM-DD' al formato 'DD/MM/AAAA' para mostrarlo
function formatoFecha(fecha) {
    if (!fecha) {
        return '';
    }
    const partes = fecha.split('-');
    // La fecha puede llegar como 'AAAA-MM-DD HH:MM:SS' (DATETIME); tomamos solo la parte de fecha
    const soloFecha = partes[0].length === 4 ? `${partes[0]}-${partes[1]}-${partes[2].slice(0, 2)}` : fecha;
    const p = soloFecha.split('-');
    return `${p[2]}/${p[1]}/${p[0]}`;
}

// Mensaje con el resultado de cancelar o volver a matricularse, encima de las tablas.
// tipo: 'success' (verde) o 'danger' (rojo). mostrarMensaje (utils.js) usa textContent.
function mostrarAviso(tipo, texto) {
    mostrarMensaje(avisoEl, tipo, texto);
    avisoEl.classList.remove('d-none');
}

function mostrarError(mensaje) {
    estadoCargando.classList.add('d-none');
    estadoError.textContent = mensaje;
    estadoError.classList.remove('d-none');
}

// Crea una fila <tr> para una matrícula activa (con botón de cancelar)
function crearFilaActiva(matricula) {
    const tr = document.createElement('tr');

    const tdCurso = document.createElement('td');
    const enlace = document.createElement('a');
    enlace.href = `detalle-curso.html?id=${matricula.id_curso}`;
    enlace.textContent = matricula.nombre_curso;
    tdCurso.append(enlace);

    const tdFecha = document.createElement('td');
    tdFecha.textContent = formatoFecha(matricula.fecha_matricula);

    const tdAccion = document.createElement('td');
    const btnCancelar = document.createElement('button');
    btnCancelar.type = 'button';
    btnCancelar.className = 'btn btn-sm btn-outline-danger';
    btnCancelar.textContent = 'Cancelar matrícula';
    btnCancelar.dataset.id = matricula.id_matricula;
    btnCancelar.dataset.nombre = matricula.nombre_curso;
    tdAccion.append(btnCancelar);

    tr.append(tdCurso, tdFecha, tdAccion);
    return tr;
}

// Crea una fila <tr> para una matrícula cancelada (con botón para volver a matricularse)
function crearFilaCancelada(matricula) {
    const tr = document.createElement('tr');

    const tdCurso = document.createElement('td');
    const enlace = document.createElement('a');
    enlace.href = `detalle-curso.html?id=${matricula.id_curso}`;
    enlace.textContent = matricula.nombre_curso;
    tdCurso.append(enlace);

    const tdFecha = document.createElement('td');
    tdFecha.className = 'text-muted';
    tdFecha.textContent = formatoFecha(matricula.fecha_matricula);

    const tdAccion = document.createElement('td');
    const btnReactivar = document.createElement('button');
    btnReactivar.type = 'button';
    btnReactivar.className = 'btn btn-sm btn-outline-primary btn-reactivar';
    btnReactivar.textContent = 'Volver a matricularme';
    btnReactivar.dataset.id = matricula.id_matricula;
    btnReactivar.dataset.nombre = matricula.nombre_curso;
    tdAccion.append(btnReactivar);

    tr.append(tdCurso, tdFecha, tdAccion);
    return tr;
}

function pintarMatriculas(matriculas) {
    estadoCargando.classList.add('d-none');
    contenidoMatriculas.classList.remove('d-none');

    const activas    = matriculas.filter(m => m.estado === 'activa');
    const canceladas = matriculas.filter(m => m.estado === 'cancelada');

    // Activas
    if (activas.length === 0) {
        sinActivas.classList.remove('d-none');
        tablaActivas.classList.add('d-none');
        filasActivas.replaceChildren();
    } else {
        sinActivas.classList.add('d-none');
        const fragmento = document.createDocumentFragment();
        activas.forEach(m => fragmento.append(crearFilaActiva(m)));
        filasActivas.replaceChildren(fragmento);
        tablaActivas.classList.remove('d-none');
    }

    // Canceladas
    if (canceladas.length === 0) {
        sinCanceladas.classList.remove('d-none');
        tablaCanceladas.classList.add('d-none');
        filasCancel.replaceChildren();
    } else {
        sinCanceladas.classList.add('d-none');
        const fragmento = document.createDocumentFragment();
        canceladas.forEach(m => fragmento.append(crearFilaCancelada(m)));
        filasCancel.replaceChildren(fragmento);
        tablaCanceladas.classList.remove('d-none');
    }
}

// ===== Cancelar matrícula =====
// Delegación de eventos en la tabla de activas
tablaActivas.addEventListener('click', async (event) => {
    const btn = event.target.closest('.btn-outline-danger');
    if (!btn) {
        return;
    }

    const id      = btn.dataset.id;
    const nombre  = btn.dataset.nombre;

    if (!confirm(`¿Cancelar tu matrícula en "${nombre}"?`)) {
        return;
    }

    avisoEl.classList.add('d-none');   // se quita el mensaje de la operación anterior
    btn.disabled = true;
    btn.textContent = 'Cancelando…';

    try {
        const respuesta = await fetch(`/api/matriculas/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: 'cancelada' })
        });

        if (!respuesta.ok) {
            const datos = await respuesta.json();
            mostrarAviso('danger', datos.error ?? 'No se ha podido cancelar la matrícula.');
            btn.disabled = false;
            btn.textContent = 'Cancelar matrícula';
            return;
        }

        // Recargar la lista para reflejar el cambio e informar del resultado
        cargarMatriculas();
        mostrarAviso('success', `Has cancelado tu matrícula en "${nombre}".`);
    } catch (err) {
        mostrarAviso('danger', 'Error de red. Inténtalo de nuevo.');
        btn.disabled = false;
        btn.textContent = 'Cancelar matrícula';
    }
});

// ===== Volver a matricularme =====
// PATCH /api/matriculas/:id { estado: 'activa' }: el servidor comprueba que el curso siga activo y con plazas
tablaCanceladas.addEventListener('click', async (event) => {
    const btn = event.target.closest('.btn-reactivar');
    if (!btn) {
        return;
    }

    const id     = btn.dataset.id;
    const nombre = btn.dataset.nombre;

    if (!confirm(`¿Volver a matricularte en "${nombre}"?`)) {
        return;
    }

    avisoEl.classList.add('d-none');   // se quita el mensaje de la operación anterior
    btn.disabled = true;
    btn.textContent = 'Matriculando…';

    try {
        const respuesta = await fetch(`/api/matriculas/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: 'activa' })
        });

        if (!respuesta.ok) {
            const datos = await respuesta.json();
            mostrarAviso('danger', datos.error ?? 'No se ha podido reactivar la matrícula.');
            btn.disabled = false;
            btn.textContent = 'Volver a matricularme';
            return;
        }

        cargarMatriculas();
        mostrarAviso('success', `Te has vuelto a matricular en "${nombre}".`);
    } catch (err) {
        mostrarAviso('danger', 'Error de red. Inténtalo de nuevo.');
        btn.disabled = false;
        btn.textContent = 'Volver a matricularme';
    }
});

// ===== Carga inicial =====
async function cargarMatriculas() {
    estadoCargando.classList.remove('d-none');
    contenidoMatriculas.classList.add('d-none');
    estadoError.classList.add('d-none');

    try {
        const respuesta = await fetch('/api/matriculas/mias');

        if (respuesta.status === 401) {
            mostrarError('Debes iniciar sesión para ver tus matrículas.');
            return;
        }
        if (!respuesta.ok) {
            const datos = await respuesta.json();
            mostrarError(datos.error ?? 'No se han podido cargar las matrículas.');
            return;
        }

        const matriculas = await respuesta.json();
        pintarMatriculas(matriculas);
    } catch (err) {
        mostrarError('Error de red. Comprueba tu conexión e inténtalo de nuevo.');
    }
}

cargarMatriculas();
