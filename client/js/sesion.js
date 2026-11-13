// ===== Sesión de usuario, permisos y avisos entre páginas =====
// usuarios_iniciales y CLAVE_USUARIOS vienen de datos.js; cargarLista y buscarPorId, de utils.js
const CLAVE_SESION = 'aw_sesion';
const CLAVE_AVISO = 'aw_aviso';

// La sesión vive en sessionStorage: se borra al cerrar la pestaña.
// Solo se guarda el id del usuario (nunca la contraseña). Cada vez que se pregunta quién
// es el usuario se busca en la lista, así un cambio de estado o de rol se aplica al momento.
function iniciarSesion(usuario) {
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify({ usuarioId: usuario.id }));
}

function cerrarSesion() {
    sessionStorage.removeItem(CLAVE_SESION);
}

// Devuelve el usuario con sesión iniciada, o null si no hay ninguno
function usuarioActual() {
    const guardada = JSON.parse(sessionStorage.getItem(CLAVE_SESION));   // null si no hay sesión
    if (guardada === null) {
        return null;
    }

    const usuarios = cargarLista(CLAVE_USUARIOS, usuarios_iniciales);
    const usuario = buscarPorId(usuarios, guardada.usuarioId);

    // Si el usuario ya no existe o lo han desactivado, la sesión deja de valer
    if (!usuario || usuario.estado === 'inactivo') {
        cerrarSesion();
        return null;
    }
    return usuario;
}

function esAdmin() {
    const usuario = usuarioActual();
    return usuario !== null && usuario.rol === 'admin';
}

// Guarda las preferencias de accesibilidad en el perfil del usuario con sesión (si no hay sesión, no hace nada)
function guardarAccesibilidadUsuario(preferencias) {
    const usuario = usuarioActual();
    if (usuario === null) {
        return;
    }

    const usuarios = cargarLista(CLAVE_USUARIOS, usuarios_iniciales);
    const actualizados = usuarios.map(u => {
        if (u.id === usuario.id) {
            return { ...u, accesibilidad: { ...preferencias } };
        }
        return u;
    });
    guardarLista(CLAVE_USUARIOS, actualizados);
}

// ===== Avisos que viajan de una página a la siguiente =====
// Ejemplo: al cerrar sesión se guarda "Has cerrado sesión" y la página de inicio lo muestra una vez.
function guardarAviso(tipo, texto) {
    sessionStorage.setItem(CLAVE_AVISO, JSON.stringify({ tipo, texto }));
}

// Lee el aviso pendiente (o null) y lo borra, para que no se vuelva a mostrar
function leerAviso() {
    const aviso = JSON.parse(sessionStorage.getItem(CLAVE_AVISO));
    sessionStorage.removeItem(CLAVE_AVISO);
    return aviso;
}

// ===== Control de acceso =====
// nivel: 'publica' (cualquiera), 'privada' (cualquier usuario con sesión) o 'admin' (solo administradores)
// Devuelve null si se puede entrar, o { destino, tipo, texto } con adónde mandar al visitante y por qué.
function comprobarAcceso(nivel) {
    if (nivel === 'publica') {
        return null;
    }

    const usuario = usuarioActual();
    if (usuario === null) {
        return { destino: 'pages/login.html', tipo: 'warning', texto: 'Inicia sesión para acceder a esa página.' };
    }
    if (nivel === 'admin' && usuario.rol !== 'admin') {
        return { destino: 'index.html', tipo: 'danger', texto: 'No tienes permisos para acceder a esa página.' };
    }
    return null;
}

// raiz es la ruta de vuelta a client/: '' desde index.html y '../' desde pages/
function exigirAcceso(nivel, raiz) {
    const denegado = comprobarAcceso(nivel);
    if (denegado === null) {
        return true;
    }

    guardarAviso(denegado.tipo, denegado.texto);
    location.replace(raiz + denegado.destino);
    return false;
}
