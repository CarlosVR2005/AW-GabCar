// ===== Navbar: el HTML del menú está escrito en cada página; este script solo lo ajusta según la sesión =====
// usuarioActual, exigirAcceso, cerrarSesion, guardarAviso y leerAviso vienen de sesion.js
// Cada página trae <body data-raiz="../" data-acceso="privada">: la ruta de vuelta a client/ y quién puede entrar.
const raiz = document.body.dataset.raiz;
const nivelAcceso = document.body.dataset.acceso;

// En el HTML, los elementos que no ve todo el mundo llevan data-ver="sesion", "admin" o "invitado".
// Aquí se ocultan (clase d-none de Bootstrap) los que no corresponden al visitante actual.
function ajustarMenu() {
    const usuario = usuarioActual();               // null si no hay sesión

    for (const elemento of document.querySelectorAll('[data-ver]')) {
        const quien = elemento.dataset.ver;
        let visible;

        if (quien === 'invitado') {
            visible = usuario === null;
        } else if (quien === 'sesion') {
            visible = usuario !== null;
        } else {                                   // 'admin'
            visible = usuario !== null && usuario.rol === 'admin';
        }

        if (!visible) {
            elemento.classList.add('d-none');
        }
    }

    if (usuario !== null) {
        document.getElementById('saludo').textContent = `Hola, ${usuario.nombre}`;
    }
}

// "Cerrar sesión" es un enlace a la página de inicio: al pulsarlo se borra la sesión y el navegador sigue el enlace
function activarCerrarSesion() {
    document.getElementById('btn-salir').addEventListener('click', () => {
        cerrarSesion();
        guardarAviso('info', 'Has cerrado sesión.');
    });
}

// Si otra página dejó un aviso pendiente (por ejemplo "Has cerrado sesión"), se enseña justo bajo la cabecera
function mostrarAvisoPendiente() {
    const aviso = leerAviso();
    if (aviso === null) {
        return;
    }

    const contenedor = document.createElement('div');
    contenedor.className = 'container mt-3';

    const alerta = document.createElement('div');
    alerta.className = `alert alert-${aviso.tipo} mb-0`;
    alerta.setAttribute('role', 'alert');
    alerta.textContent = aviso.texto;

    contenedor.append(alerta);
    document.getElementById('cabecera').after(contenedor);
}

// Primero se comprueba el acceso; si no se puede entrar, ya se ha redirigido y no se hace nada más
if (exigirAcceso(nivelAcceso, raiz)) {
    ajustarMenu();
    activarCerrarSesion();
    mostrarAvisoPendiente();
}
