// ===== Admin · Matrículas: lista todas las matrículas y permite cancelarlas o reactivarlas =====
// Solo el admin puede acceder a esta página (data-acceso="admin").
// El filtro por estado se envía al servidor como parámetro de consulta: /api/matriculas?estado=activa

const estadoCargando      = document.getElementById('estado-cargando');
const estadoError         = document.getElementById('estado-error');
const contenidoMatriculas = document.getElementById('contenido-matriculas');
const avisoEl             = document.getElementById('aviso');
const filtroEstado        = document.getElementById('filtro-estado');
const contadorEl          = document.getElementById('contador');
const sinMatriculas       = document.getElementById('sin-matriculas');
const tablaMatriculas     = document.getElementById('tabla-matriculas');
const filasMatriculas     = document.getElementById('filas-matriculas');

// La fecha llega como 'AAAA-MM-DD HH:MM:SS'; se muestra como 'DD/MM/AAAA'
function formatoFecha(fecha) {
    if (!fecha) {
        return '';
    }
    const [anio, mes, dia] = String(fecha).slice(0, 10).split('-');
    return `${dia}/${mes}/${anio}`;
}

function mostrarError(mensaje) {
    estadoCargando.classList.add('d-none');
    contenidoMatriculas.classList.add('d-none');
    estadoError.textContent = mensaje;
    estadoError.classList.remove('d-none');
}

function mostrarAviso(tipo, texto) {
    mostrarMensaje(avisoEl, tipo, texto);
    avisoEl.classList.remove('d-none');
}

function crearFila(matricula) {
    const tr = document.createElement('tr');

    const tdId = document.createElement('td');
    tdId.textContent = matricula.id_matricula;

    const tdAlumno = document.createElement('td');
    tdAlumno.textContent = matricula.nombre_usuario;
    const correo = document.createElement('div');
    correo.className = 'small text-muted';
    correo.textContent = matricula.email;
    tdAlumno.append(correo);

    const tdCurso = document.createElement('td');
    tdCurso.textContent = matricula.nombre_curso;

    const tdFecha = document.createElement('td');
    tdFecha.textContent = formatoFecha(matricula.fecha_matricula);

    const activa = matricula.estado === 'activa';

    const tdEstado = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = activa ? 'badge text-bg-success' : 'badge text-bg-secondary';
    badge.textContent = activa ? 'Activa' : 'Cancelada';
    tdEstado.append(badge);

    const tdAccion = document.createElement('td');
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = activa ? 'btn btn-sm btn-outline-danger' : 'btn btn-sm btn-outline-success';
    boton.textContent = activa ? 'Cancelar' : 'Reactivar';
    // El nuevo estado que se pedirá al servidor, y datos para el mensaje de confirmación
    boton.dataset.id = matricula.id_matricula;
    boton.dataset.nuevoEstado = activa ? 'cancelada' : 'activa';
    boton.dataset.alumno = matricula.nombre_usuario;
    boton.dataset.curso = matricula.nombre_curso;
    boton.setAttribute('aria-label',
        `${activa ? 'Cancelar' : 'Reactivar'} la matrícula de ${matricula.nombre_usuario} en ${matricula.nombre_curso}`);
    tdAccion.append(boton);

    tr.append(tdId, tdAlumno, tdCurso, tdFecha, tdEstado, tdAccion);
    return tr;
}

function pintarMatriculas(matriculas) {
    estadoCargando.classList.add('d-none');
    estadoError.classList.add('d-none');
    contenidoMatriculas.classList.remove('d-none');

    const total = matriculas.length;
    contadorEl.textContent = total === 1 ? '1 matrícula' : `${total} matrículas`;

    if (total === 0) {
        sinMatriculas.classList.remove('d-none');
        tablaMatriculas.classList.add('d-none');
        return;
    }

    sinMatriculas.classList.add('d-none');
    tablaMatriculas.classList.remove('d-none');
    const fragmento = document.createDocumentFragment();
    matriculas.forEach(m => fragmento.append(crearFila(m)));
    filasMatriculas.replaceChildren(fragmento);
}

async function cargarMatriculas() {
    const estado = filtroEstado.value;
    const url = estado ? `/api/matriculas?estado=${estado}` : '/api/matriculas';

    try {
        const respuesta = await fetch(url);

        if (respuesta.status === 401) {
            mostrarError('Debes iniciar sesión para acceder a esta página.');
            return;
        }
        if (respuesta.status === 403) {
            mostrarError('No tienes permiso para ver esta página.');
            return;
        }
        if (!respuesta.ok) {
            const datos = await respuesta.json();
            mostrarError(datos.error ?? 'No se han podido cargar las matrículas.');
            return;
        }

        pintarMatriculas(await respuesta.json());
    } catch (err) {
        mostrarError('Error de red. Comprueba tu conexión e inténtalo de nuevo.');
    }
}

// Cancelar o reactivar: PATCH /api/matriculas/:id con { estado }
// Delegación de eventos: un solo listener en la tabla para todos los botones
tablaMatriculas.addEventListener('click', async (evento) => {
    const boton = evento.target.closest('button[data-id]');
    if (!boton) {
        return;
    }

    const { id, nuevoEstado, alumno, curso } = boton.dataset;
    const verbo = nuevoEstado === 'cancelada' ? 'Cancelar' : 'Reactivar';
    if (!confirm(`¿${verbo} la matrícula de ${alumno} en "${curso}"?`)) {
        return;
    }

    boton.disabled = true;

    try {
        const respuesta = await fetch(`/api/matriculas/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: nuevoEstado })
        });
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            mostrarAviso('danger', datos.error ?? 'No se ha podido cambiar la matrícula.');
            boton.disabled = false;
            return;
        }

        mostrarAviso('success', datos.mensaje);
        cargarMatriculas();
    } catch (err) {
        mostrarAviso('danger', 'Error de red. Inténtalo de nuevo.');
        boton.disabled = false;
    }
});

filtroEstado.addEventListener('change', cargarMatriculas);

cargarMatriculas();
