const usuarios_iniciales = [
    { id: 1, nombre: 'Administrador', email: 'admin@centro.es', password: 'admin1234', rol: 'admin' },
    { id: 2, nombre: 'Alumno de ejemplo', email: 'alumno@centro.es', password: 'alumno1234', rol: 'alumno' }
];

const CLAVE_USUARIOS = 'aw_usuarios';
let usuarios = cargarLista(CLAVE_USUARIOS, usuarios_iniciales);

const formRegistro = document.getElementById('form-registro');
const formLogin = document.getElementById('form-login');

// Muestra un mensaje de éxito ('success') o de error ('danger')
function mostrarMensaje(contenedor, tipo, texto) {
    contenedor.className = `alert alert-${tipo}`;
    contenedor.textContent = texto;
}

// Quita el aviso rojo de un campo cuando el usuario escribe en él
function quitarErrorAlEscribir(form) {
    form.addEventListener('input', (event) => {
        event.target.classList.remove('is-invalid');
        event.target.removeAttribute('aria-invalid');
    });
}

// ===== Registro: validación =====
function validarNombreUsuario(nombre) {
    if (nombre === '') {
        return 'El nombre es obligatorio.';
    }
    if (nombre.length < 3) {
        return 'El nombre debe tener al menos 3 caracteres.';
    }
    return '';
}

function validarEmailRegistro(email) {
    if (email === '') {
        return 'El correo electrónico es obligatorio.';
    }
    if (formRegistro.elements.email.validity.typeMismatch) {
        return 'Introduce un correo válido (por ejemplo, nombre@dominio.es).';
    }
    const existe = usuarios.find(u => u.email === email);
    if (existe) {
        return 'Ya hay una cuenta con ese correo.';
    }
    return '';
}

function validarPassword(password) {
    if (password === '') {
        return 'La contraseña es obligatoria.';
    }
    if (password.length < 8) {
        return 'La contraseña debe tener al menos 8 caracteres.';
    }
    return '';
}

function validarPassword2(password, password2) {
    if (password2 === '') {
        return 'Repite la contraseña.';
    }
    if (password2 !== password) {
        return 'Las contraseñas no coinciden.';
    }
    return '';
}

function validarRegistro(datos) {
    const errores = {};

    const errorNombre = validarNombreUsuario(datos.nombre);
    if (errorNombre !== '') {
        errores.nombre = errorNombre;
    }

    const errorEmail = validarEmailRegistro(datos.email);
    if (errorEmail !== '') {
        errores.email = errorEmail;
    }

    const errorPassword = validarPassword(datos.password);
    if (errorPassword !== '') {
        errores.password = errorPassword;
    }

    const errorPassword2 = validarPassword2(datos.password, datos.password2);
    if (errorPassword2 !== '') {
        errores.password2 = errorPassword2;
    }

    return errores;
}

// ===== Registro: evento =====
if (formRegistro) {
    const mensajeRegistro = document.getElementById('registro-mensaje');

    formRegistro.addEventListener('submit', (event) => {
        event.preventDefault();
        mensajeRegistro.classList.add('d-none');

        // Leer y normalizar (la contraseña NO se recorta)
        const datos = {
            nombre: formRegistro.elements.nombre.value.trim(),
            email: formRegistro.elements.email.value.trim().toLowerCase(),
            password: formRegistro.elements.password.value,
            password2: formRegistro.elements.password2.value
        };

        // Validar y feedback
        const errores = validarRegistro(datos);
        mostrarErroresFormulario(formRegistro, errores);
        if (Object.keys(errores).length > 0) {
            return;
        }

        // Procesar: guardar el usuario en el array
        const nuevoUsuario = {
            id: nuevoId(usuarios),
            nombre: datos.nombre,
            email: datos.email,
            password: datos.password,
            rol: 'alumno'
        };
        usuarios.push(nuevoUsuario);
        guardarLista(CLAVE_USUARIOS, usuarios);

        formRegistro.reset();
        mostrarMensaje(mensajeRegistro, 'success', 'Cuenta creada correctamente. Ya puedes iniciar sesión.');
    });

    quitarErrorAlEscribir(formRegistro);
}

// ===== Login =====
if (formLogin) {
    const mensajeLogin = document.getElementById('login-mensaje');

    formLogin.addEventListener('submit', (event) => {
        event.preventDefault();
        mensajeLogin.classList.add('d-none');

        const email = formLogin.elements.email.value.trim().toLowerCase();
        const password = formLogin.elements.password.value;

        // Campos obligatorios
        const errores = {};
        if (email === '') {
            errores.email = 'Introduce tu correo electrónico.';
        }
        if (password === '') {
            errores.password = 'Introduce tu contraseña.';
        }
        mostrarErroresFormulario(formLogin, errores);
        if (Object.keys(errores).length > 0) {
            return;
        }

        // Comparar con el array de usuarios
        const cuentaExiste = usuarios.find(u => u.email === email);
        if (!cuentaExiste) {
            mostrarMensaje(mensajeLogin, 'danger', 'No existe ninguna cuenta con ese correo electrónico.');
            return;
        }
        if (cuentaExiste.password === password) {
            mostrarMensaje(mensajeLogin, 'success', `Bienvenido/a, ${cuentaExiste.nombre}.`);
        } else {
            mostrarMensaje(mensajeLogin, 'danger', 'La contraseña introducida no es correcta.');
        }
    });

    quitarErrorAlEscribir(formLogin);
}
