// ===== Admin · Usuarios: carga todos los usuarios con fetch =====
// Solo el admin puede acceder a esta página (data-acceso="admin").
// La contraseña nunca aparece: el modelo la excluye de la consulta.

const estadoCargando    = document.getElementById('estado-cargando');
const estadoError       = document.getElementById('estado-error');
const contenidoUsuarios = document.getElementById('contenido-usuarios');
const contadorEl        = document.getElementById('contador');
const filasUsuarios     = document.getElementById('filas-usuarios');

// Convierte 'AAAA-MM-DD' al formato 'DD/MM/AAAA'
function formatoFecha(fecha) {
    if (!fecha) {
        return '';
    }
    const partes = String(fecha).split('-');
    if (partes.length < 3) {
        return String(fecha);
    }
    return `${partes[2].slice(0, 2)}/${partes[1]}/${partes[0]}`;
}

function mostrarError(mensaje) {
    estadoCargando.classList.add('d-none');
    estadoError.textContent = mensaje;
    estadoError.classList.remove('d-none');
}

function crearFila(usuario) {
    const tr = document.createElement('tr');

    const tdId = document.createElement('td');
    tdId.textContent = usuario.id_usuario;

    const tdNombre = document.createElement('td');
    tdNombre.textContent = usuario.nombre;

    const tdEmail = document.createElement('td');
    tdEmail.textContent = usuario.email;

    const tdRol = document.createElement('td');
    const badgeRol = document.createElement('span');
    badgeRol.className = usuario.rol === 'admin' ? 'badge text-bg-danger' : 'badge text-bg-secondary';
    badgeRol.textContent = usuario.rol;
    tdRol.append(badgeRol);

    const tdFecha = document.createElement('td');
    tdFecha.textContent = formatoFecha(usuario.fecha_registro);

    const tdActivo = document.createElement('td');
    const badgeActivo = document.createElement('span');
    badgeActivo.className = usuario.activo ? 'badge text-bg-success' : 'badge text-bg-warning text-dark';
    badgeActivo.textContent = usuario.activo ? 'Sí' : 'No';
    tdActivo.append(badgeActivo);

    tr.append(tdId, tdNombre, tdEmail, tdRol, tdFecha, tdActivo);
    return tr;
}

async function cargarUsuarios() {
    try {
        const respuesta = await fetch('/api/usuarios');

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
            mostrarError(datos.error ?? 'No se han podido cargar los usuarios.');
            return;
        }

        const usuarios = await respuesta.json();

        estadoCargando.classList.add('d-none');
        contenidoUsuarios.classList.remove('d-none');

        const total = usuarios.length;
        contadorEl.textContent = total === 1 ? '1 usuario' : `${total} usuarios`;

        const fragmento = document.createDocumentFragment();
        usuarios.forEach(u => fragmento.append(crearFila(u)));
        filasUsuarios.replaceChildren(fragmento);
    } catch (err) {
        mostrarError('Error de red. Comprueba tu conexión e inténtalo de nuevo.');
    }
}

cargarUsuarios();
