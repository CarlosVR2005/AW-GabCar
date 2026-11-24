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

        // Estado del botón de matrícula
        // TODO (Carlos): conectar a POST /api/matriculas cuando esté disponible
        if (curso.estado !== 'activo') {
            btnMatricular.disabled = true;
            avisoMatricula.textContent = 'Este curso no está activo.';
        } else if (plazasLibres <= 0) {
            btnMatricular.disabled = true;
            avisoMatricula.textContent = 'No quedan plazas disponibles.';
        } else {
            // El botón se activa cuando Carlos implemente POST /api/matriculas
            btnMatricular.disabled = true;
            avisoMatricula.textContent = 'La matrícula online estará disponible próximamente.';
        }
    } catch (err) {
        mostrarError('Error de red. Comprueba tu conexión e inténtalo de nuevo.');
    }
}

cargarDetalle();
