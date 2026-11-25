// ===== Navbar: el HTML del menú está escrito en cada página; este script solo lo ajusta según la sesión =====
// sesionLista, usuarioActual, exigirAcceso, cerrarSesion, guardarAviso y leerAviso vienen de sesion.js
// Cada página trae <body data-raiz="../" data-acceso="privada">: la ruta de vuelta a client/ y quién puede entrar.
const raiz = document.body.dataset.raiz;
const nivelAcceso = document.body.dataset.acceso;

// En el HTML, los elementos que no ve todo el mundo llevan data-ver="invitado", "sesion", "alumno" o "admin".
// Aquí se ocultan (clase d-none de Bootstrap) los que no corresponden al visitante actual.
function ajustarMenu() {
    const usuario = usuarioActual();               // null si no hay sesión

    for (const elemento of document.querySelectorAll('[data-ver]')) {
        const quien = elemento.dataset.ver;
        let visible = false;

        if (quien === 'invitado') {
            visible = usuario === null;
        } else if (quien === 'sesion') {
            visible = usuario !== null;
        } else if (quien === 'alumno') {
            visible = usuario !== null && usuario.rol === 'alumno';
        } else if (quien === 'admin') {
            visible = usuario !== null && usuario.rol === 'admin';
        }

        if (!visible) {
            elemento.classList.add('d-none');
        }
    }

    if (usuario !== null) {
        document.getElementById('saludo').textContent = `Hola, ${usuario.nombre}`;
    }

    // Hasta aquí, el CSS tenía ocultos todos los [data-ver] para que no "parpadeen" mientras llega la sesión
    document.body.classList.add('sesion-lista');
}

// "Cerrar sesión": se cierra la sesión en el servidor y se vuelve a la página de inicio con un aviso
function activarCerrarSesion() {
    document.getElementById('btn-salir').addEventListener('click', async () => {
        await cerrarSesion();
        guardarAviso('info', 'Has cerrado sesión.');
        location.href = raiz + 'index.html';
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

// Primero se espera a saber quién es el usuario (lo pregunta sesion.js al servidor).
// Después se comprueba el acceso; si no se puede entrar, ya se ha redirigido y no se hace nada más.
sesionLista.then(() => {
    if (exigirAcceso(nivelAcceso, raiz)) {
        ajustarMenu();
        activarCerrarSesion();
        mostrarAvisoPendiente();
    }
});
