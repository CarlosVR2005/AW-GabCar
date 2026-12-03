// ===== Autenticación: registro y login con fetch a la API del servidor =====
// La sesión vive en el servidor; la cookie la gestiona el navegador automáticamente.
// No se guarda nada en localStorage (excepto las preferencias de accesibilidad, que son de utils.js).

const formRegistro = document.getElementById('form-registro');
const formLogin    = document.getElementById('form-login');

// ===== Validación en cliente para el registro (duplicada en el servidor; aquí es solo UX) =====

function validarNombreCliente(nombre) {
    if (nombre === '') {
        return 'El nombre es obligatorio.';
    }
    if (nombre.length < 3) {
        return 'El nombre debe tener al menos 3 caracteres.';
    }
    return '';
}

function validarEmailCliente(email, form) {
    if (email === '') {
        return 'El correo electrónico es obligatorio.';
    }
    if (form.elements.email.validity.typeMismatch) {
        return 'Introduce un correo válido (por ejemplo, nombre@dominio.es).';
    }
    return '';
}

function validarPasswordCliente(password) {
    if (password === '') {
        return 'La contraseña es obligatoria.';
    }
    if (password.length < 8) {
        return 'La contraseña debe tener al menos 8 caracteres.';
    }
    return '';
}

function validarConfirmacion(password, password2) {
    if (password2 === '') {
        return 'Repite la contraseña.';
    }
    if (password2 !== password) {
        return 'Las contraseñas no coinciden.';
    }
    return '';
}

// ===== Registro =====
if (formRegistro) {
    const mensajeRegistro = document.getElementById('registro-mensaje');

    formRegistro.addEventListener('submit', async (event) => {
        event.preventDefault();
        mensajeRegistro.classList.add('d-none');

        // 1. Leer (la contraseña NO se recorta con trim)
        const nombre    = formRegistro.elements.nombre.value.trim();
        const email     = formRegistro.elements.email.value.trim().toLowerCase();
        const password  = formRegistro.elements.password.value;
        const password2 = formRegistro.elements.password2.value;

        // 2. Validación en cliente
        const errores = {};
        const eNombre = validarNombreCliente(nombre);
        if (eNombre !== '') {
            errores.nombre = eNombre;
        }
        const eEmail = validarEmailCliente(email, formRegistro);
        if (eEmail !== '') {
            errores.email = eEmail;
        }
        const ePassword = validarPasswordCliente(password);
        if (ePassword !== '') {
            errores.password = ePassword;
        }
        const ePassword2 = validarConfirmacion(password, password2);
        if (ePassword2 !== '') {
            errores.password2 = ePassword2;
        }

        mostrarErroresFormulario(formRegistro, errores);
        if (Object.keys(errores).length > 0) {
            return;
        }

        // 3. Enviar al servidor
        try {
            const respuesta = await fetch('/api/auth/registro', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nombre, email, password, password2 })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                // Si el servidor devuelve errores por campo (400 o 409), pintarlos
                if (datos.errores) {
                    mostrarErroresFormulario(formRegistro, datos.errores);
                }
                mostrarMensaje(mensajeRegistro, 'danger', datos.error ?? 'Ha ocurrido un error. Inténtalo de nuevo.');
                return;
            }

            // Éxito
            formRegistro.reset();
            mostrarErroresFormulario(formRegistro, {});
            mostrarMensaje(mensajeRegistro, 'success', datos.mensaje ?? 'Cuenta creada correctamente. Ya puedes iniciar sesión.');
        } catch (err) {
            mostrarMensaje(mensajeRegistro, 'danger', 'Error de red. Comprueba tu conexión e inténtalo de nuevo.');
        }
    });

    quitarErrorAlEscribir(formRegistro);
}

// ===== Login =====
if (formLogin) {
    const mensajeLogin = document.getElementById('login-mensaje');

    formLogin.addEventListener('submit', async (event) => {
        event.preventDefault();
        mensajeLogin.classList.add('d-none');

        const email    = formLogin.elements.email.value.trim().toLowerCase();
        const password = formLogin.elements.password.value;

        // Validación en cliente: campos vacíos y formato del correo (la misma función que el registro)
        const errores = {};
        const eEmail = validarEmailCliente(email, formLogin);
        if (eEmail) {
            errores.email = eEmail;
        }
        if (password === '') {
            errores.password = 'Introduce tu contraseña.';
        }
        mostrarErroresFormulario(formLogin, errores);
        if (Object.keys(errores).length > 0) {
            return;
        }

        try {
            const respuesta = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                mostrarMensaje(mensajeLogin, 'danger', datos.error ?? 'Credenciales incorrectas.');
                return;
            }

            // Login correcto: redirigir según el rol (el servidor guarda la sesión en la cookie)
            if (datos.rol === 'admin') {
                location.href = 'admin-dashboard.html';
            } else {
                location.href = 'cursos.html';
            }
        } catch (err) {
            mostrarMensaje(mensajeLogin, 'danger', 'Error de red. Comprueba tu conexión e inténtalo de nuevo.');
        }
    });

    quitarErrorAlEscribir(formLogin);
}
