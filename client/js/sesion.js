// ===== Sesión de usuario, permisos y avisos entre páginas =====
// La sesión vive en el SERVIDOR (express-session): el navegador solo guarda la cookie con el id de sesión.
// Para saber quién está conectado se pregunta a GET /api/auth/sesion, que devuelve
// { id_usuario, nombre, rol } o null. Aquí no se guarda nada del usuario en localStorage ni en sessionStorage.
const CLAVE_AVISO = 'aw_aviso';

let usuarioSesion = null;   // el usuario conectado, o null; se rellena al cargar la página

// Pregunta al servidor quién está conectado. Si no hay respuesta, se trata como "sin sesión".
async function cargarSesion() {
    try {
        const respuesta = await fetch('/api/auth/sesion');
        if (respuesta.ok) {
            usuarioSesion = await respuesta.json();
        }
    } catch (error) {
        usuarioSesion = null;
    }
    return usuarioSesion;
}

// Promesa que se cumple cuando ya se sabe quién es el usuario.
// navbar.js y los scripts de cada página esperan a ella (sesionLista.then(...)) antes de usar
// usuarioActual() o esAdmin(); si no, preguntarían antes de que llegue la respuesta del servidor.
const sesionLista = cargarSesion();

// Devuelve el usuario con sesión iniciada, o null si no hay ninguno
function usuarioActual() {
    return usuarioSesion;
}

function esAdmin() {
    return usuarioSesion !== null && usuarioSesion.rol === 'admin';
}

function esAlumno() {
    return usuarioSesion !== null && usuarioSesion.rol === 'alumno';
}

// Cierra la sesión en el servidor (destruye la sesión y borra la cookie)
async function cerrarSesion() {
    try {
        await fetch('/api/auth/logout', { method: 'POST' });
    } catch (error) {
        // Aunque falle la red, en esta página se deja de considerar al usuario como conectado
    }
    usuarioSesion = null;
}

// ===== Avisos que viajan de una página a la siguiente =====
// Ejemplo: al cerrar sesión se guarda "Has cerrado sesión" y la página de inicio lo muestra una vez.
// Es solo un mensaje para la interfaz (no tiene nada que ver con la sesión), por eso puede ir en sessionStorage.
function guardarAviso(tipo, texto) {
    sessionStorage.setItem(CLAVE_AVISO, JSON.stringify({ tipo, texto }));
}

// Lee el aviso pendiente (o null) y lo borra, para que no se vuelva a mostrar
function leerAviso() {
    const aviso = JSON.parse(sessionStorage.getItem(CLAVE_AVISO));
    sessionStorage.removeItem(CLAVE_AVISO);
    return aviso;
}

// ===== Control de acceso a las páginas =====
// Es solo para la interfaz (no enseñar una página a quien no puede usarla). Quien de verdad
// protege los datos es el servidor, que comprueba la sesión y el rol en cada petición a la API.
// nivel: 'publica' (cualquiera), 'privada' (cualquier usuario con sesión),
//        'alumno' (solo alumnos) o 'admin' (solo administradores)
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
    if (nivel === 'alumno' && usuario.rol !== 'alumno') {
        return { destino: 'index.html', tipo: 'danger', texto: 'Esa página es solo para alumnos.' };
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
