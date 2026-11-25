// ===== Detalle de un curso: carga el curso con fetch a GET /api/cursos/:id =====
// El id del curso se lee del query string: detalle-curso.html?id=3

const params          = new URLSearchParams(location.search);
const idCurso         = params.get('id');

const estadoCargando  = document.getElementById('estado-cargando');
const estadoError     = document.getElementById('estado-error');
const detalle         = document.getElementById('detalle');
const migasNombre     = document.getElementById('migas-nombre');

// Referencias a los elementos del detalle
const elNombre        = document.getElementById('detalle-nombre');
const elEstadoBadge   = document.getElementById('detalle-estado-badge');
const elPlazas        = document.getElementById('detalle-plazas');
const elDescripcion   = document.getElementById('detalle-descripcion');
const elDocente       = document.getElementById('detalle-docente');
const elAula          = document.getElementById('detalle-aula');
const elInicio        = document.getElementById('detalle-inicio');
const elFin           = document.getElementById('detalle-fin');
const elHorario       = document.getElementById('detalle-horario');
const elPlazasTotal   = document.getElementById('detalle-plazas-total');
const elImagen        = document.getElementById('detalle-imagen');
const btnMatricular   = document.getElementById('btn-matricular');
const avisoMatricula  = document.getElementById('aviso-matricula');
const resultadoMatricula = document.getElementById('resultado-matricula');

// Qué hace el botón al pulsarlo: 'matricular' (POST) o 'reactivar' (PATCH). Lo decide prepararBoton.
let accionBoton = null;
let idMatriculaCancelada = null;

// Convierte 'AAAA-MM-DD' al formato 'DD/MM/AAAA' para mostrarlo
function formatoFecha(fecha) {
    if (!fecha) {
        return '';
    }
    const partes = fecha.split('-');
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function mostrarError(mensaje) {
    estadoCargando.classList.add('d-none');
    estadoError.textContent = mensaje;
    estadoError.classList.remove('d-none');
}

// Decide qué ofrece el botón según el rol y la situación del alumno en este curso
async function prepararBoton(curso, plazasLibres) {
    accionBoton = null;
    idMatriculaCancelada = null;
    btnMatricular.disabled = true;
    btnMatricular.textContent = 'Matricularme';
    avisoMatricula.textContent = '';

    await sesionLista;
    if (esAdmin()) {
        avisoMatricula.textContent = 'Las matrículas de los alumnos se gestionan desde el panel de administración.';
        return;
    }
    if (!esAlumno()) {
        avisoMatricula.textContent = 'Solo los alumnos pueden matricularse.';
        return;
    }

    // Matrícula del alumno en este curso (si la hay): se busca entre todas las suyas
    let miMatricula = null;
    try {
        const respuesta = await fetch('/api/matriculas/mias');
        if (!respuesta.ok) {
            avisoMatricula.textContent = 'No se ha podido comprobar tu matrícula.';
            return;
        }
        const mias = await respuesta.json();
        miMatricula = mias.find(m => m.id_curso === curso.id_curso) ?? null;
    } catch (err) {
        avisoMatricula.textContent = 'No se ha podido comprobar tu matrícula.';
        return;
    }

    if (miMatricula && miMatricula.estado === 'activa') {
        btnMatricular.textContent = 'Ya estás matriculado';
        avisoMatricula.textContent = 'Puedes cancelar tu matrícula desde "Mis matrículas".';
        return;
    }
    if (curso.estado !== 'activo') {
        avisoMatricula.textContent = 'Este curso no está activo.';
        return;
    }
    if (plazasLibres <= 0) {
        avisoMatricula.textContent = 'No quedan plazas disponibles.';
        return;
    }

    btnMatricular.disabled = false;
    if (miMatricula) {
        // Matrícula cancelada: no se crea otra (la BD no lo permite), se reactiva la que había
        accionBoton = 'reactivar';
        idMatriculaCancelada = miMatricula.id_matricula;
        btnMatricular.textContent = 'Volver a matricularme';
        avisoMatricula.textContent = 'Cancelaste tu matrícula en este curso. Puedes reactivarla.';
    } else {
        accionBoton = 'matricular';
    }
}

// POST /api/matriculas { id_curso } (alta) o PATCH /api/matriculas/:id { estado: 'activa' } (reactivar)
btnMatricular.addEventListener('click', async () => {
    if (accionBoton === null) {
        return;
    }
    btnMatricular.disabled = true;   // evita enviar dos veces con un doble clic
    resultadoMatricula.classList.add('d-none');

    let url = '/api/matriculas';
    let opciones = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_curso: Number(idCurso) })
    };
    if (accionBoton === 'reactivar') {
        url = `/api/matriculas/${idMatriculaCancelada}`;
        opciones = {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: 'activa' })
        };
    }

    try {
        const respuesta = await fetch(url, opciones);
        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            // El servidor explica el motivo (sin plazas, curso inactivo, ya matriculado...)
            // y se recarga el curso por si ha cambiado algo (por ejemplo, las plazas libres)
            await cargarDetalle();
            mostrarMensaje(resultadoMatricula, 'danger', resultado.error);
            resultadoMatricula.classList.remove('d-none');
            return;
        }

        await cargarDetalle();   // se recarga para ver las plazas y el botón actualizados
        mostrarMensaje(resultadoMatricula, 'success', resultado.mensaje);
        resultadoMatricula.classList.remove('d-none');
    } catch (err) {
        mostrarMensaje(resultadoMatricula, 'danger', 'No se ha podido conectar con el servidor.');
        resultadoMatricula.classList.remove('d-none');
        btnMatricular.disabled = false;
    }
});

async function cargarDetalle() {
    // Si no hay id en la URL, mostrar error directamente
    const id = Number(idCurso);
    if (!idCurso || !Number.isInteger(id) || id <= 0) {
        mostrarError('No se ha indicado ningún curso. Vuelve al catálogo de cursos.');
        return;
    }

    try {
        const respuesta = await fetch(`/api/cursos/${id}`);

        if (respuesta.status === 404) {
            mostrarError('El curso no existe o ha sido eliminado.');
            return;
        }
        if (!respuesta.ok) {
            const datos = await respuesta.json();
            mostrarError(datos.error ?? 'No se ha podido cargar el curso.');
            return;
        }

        const curso = await respuesta.json();

        // Ocultar cargando y mostrar el detalle
        estadoCargando.classList.add('d-none');
        detalle.classList.remove('d-none');

        // Miga de pan
        migasNombre.textContent = curso.nombre;
        // Título de la página
        document.title = `Centro de Formación | ${curso.nombre}`;

        // Rellenar con textContent (nunca innerHTML)
        elNombre.textContent      = curso.nombre;
        elDescripcion.textContent = curso.descripcion;
        elDocente.textContent     = curso.docente;
        elAula.textContent        = curso.aula;
        elInicio.textContent      = formatoFecha(curso.fecha_inicio);
        elFin.textContent         = formatoFecha(curso.fecha_fin);
        elHorario.textContent     = curso.horario;

        // Plazas: libres y totales
        const plazasLibres = curso.plazas - curso.plazas_ocupadas;
        elPlazas.textContent      = `${plazasLibres} plazas libres de ${curso.plazas}`;
        elPlazasTotal.textContent = `${curso.plazas} (${plazasLibres} libres)`;

        // Badge de estado
        if (curso.estado === 'activo') {
            elEstadoBadge.className = 'badge text-bg-success fs-6';
            elEstadoBadge.textContent = 'Activo';
        } else {
            elEstadoBadge.className = 'badge text-bg-secondary fs-6';
            elEstadoBadge.textContent = 'Inactivo';
        }

        // Imagen (solo si hay ruta)
        if (curso.imagen) {
            elImagen.src = `../${curso.imagen}`;
            elImagen.alt = `Imagen del curso ${curso.nombre}`;
            elImagen.classList.remove('d-none');
        }

        // Estado del botón de matrícula (depende del curso y de la matrícula del alumno, si la tiene)
        await prepararBoton(curso, plazasLibres);
    } catch (err) {
        mostrarError('Error de red. Comprueba tu conexión e inténtalo de nuevo.');
    }
}

cargarDetalle();
