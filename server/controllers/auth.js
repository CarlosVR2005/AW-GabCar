// ===== Controlador de autenticación =====
// Registro, login, logout y consulta de sesión.
// La contraseña se guarda en texto claro: lo permite expresamente aw_practica.sql
// («excepción docente 2026-2027»). No hace falta bcrypt.
import { obtenerUsuarioPorEmail, crearUsuario } from '../models/usuarios.js';

// ===== Ayudas =====

function texto(valor) {
    if (typeof valor === 'string') {
        return valor.trim();
    }
    return '';
}

// Comprueba que el email tiene el formato básico nombre@dominio.ext
function esEmailValido(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// En la terminal solo el código del error: el mensaje de MariaDB incluye la consulta con sus
// parámetros, y entre ellos puede ir la contraseña
function errorInterno(res, err, accion) {
    console.error(`Error al ${accion}:`, err.code ?? err.name);
    res.status(500).json({ error: 'Se ha producido un error en el servidor. Inténtalo más tarde.' });
}

// ===== POST /api/auth/registro =====
export async function registrarUsuario(req, res) {
    try {
        const nombre   = texto(req.body.nombre);
        const email    = texto(req.body.email).toLowerCase();
        const password = typeof req.body.password  === 'string' ? req.body.password  : '';
        const password2= typeof req.body.password2 === 'string' ? req.body.password2 : '';

        // Validar campo a campo (mismas claves que el formulario del cliente)
        const errores = {};

        if (nombre.length < 3 || nombre.length > 100) {
            errores.nombre = 'El nombre debe tener entre 3 y 100 caracteres.';
        }

        if (!esEmailValido(email)) {
            errores.email = 'Introduce un correo válido (por ejemplo, nombre@dominio.es).';
        } else if (email.length > 150) {
            errores.email = 'El correo no puede tener más de 150 caracteres.';
        } else if (await obtenerUsuarioPorEmail(email)) {
            // El email ya existe: 409 Conflict (se devuelve como error de campo para mostrarlo junto al input)
            return res.status(409).json({
                error: 'Revisa los datos.',
                errores: { email: 'Ya hay una cuenta con ese correo electrónico.' }
            });
        }

        if (password.length < 8 || password.length > 255) {
            errores.password = 'La contraseña debe tener entre 8 y 255 caracteres.';
        }

        if (password2 === '') {
            errores.password2 = 'Repite la contraseña.';
        } else if (password2 !== password) {
            errores.password2 = 'Las contraseñas no coinciden.';
        }

        if (Object.keys(errores).length > 0) {
            return res.status(400).json({ error: 'Revisa los datos.', errores });
        }

        // El rol siempre lo pone el servidor: nunca se lee del body
        await crearUsuario({ nombre, email, password });
        res.status(201).json({ mensaje: 'Cuenta creada correctamente. Ya puedes iniciar sesión.' });
    } catch (err) {
        errorInterno(res, err, 'registrar el usuario');
    }
}

// ===== POST /api/auth/login =====
export async function iniciarSesion(req, res) {
    try {
        const email    = texto(req.body.email).toLowerCase();
        const password = typeof req.body.password === 'string' ? req.body.password : '';

        // Validar campos vacíos en cliente; aquí solo se devuelve el mensaje genérico
        // para no filtrar si el email existe o no (seguridad básica)
        const CREDENCIALES_INCORRECTAS = { error: 'Credenciales incorrectas.' };

        if (!email || !password) {
            return res.status(401).json(CREDENCIALES_INCORRECTAS);
        }

        const usuario = await obtenerUsuarioPorEmail(email);
        if (!usuario) {
            return res.status(401).json(CREDENCIALES_INCORRECTAS);
        }
        if (usuario.password !== password) {
            return res.status(401).json(CREDENCIALES_INCORRECTAS);
        }
        if (!usuario.activo) {
            return res.status(401).json({ error: 'Tu cuenta está desactivada. Contacta con el centro.' });
        }

        // Al iniciar sesión se cambia el identificador de la sesión (regenerate): borra la sesión anterior
        // de la tabla y crea otra con un id nuevo. Así, si alguien conocía el id de antes (por ejemplo,
        // nos lo "colocó" en el navegador), no le sirve para entrar con nuestra cuenta ("fijación de sesión").
        req.session.regenerate((err) => {
            if (err) {
                return errorInterno(res, err, 'iniciar sesión');
            }
            // Guardar en la sesión del servidor solo los datos que necesitan los middlewares de Carlos
            req.session.usuario = {
                id_usuario: usuario.id_usuario,
                nombre: usuario.nombre,
                rol: usuario.rol
            };
            // Responder con los datos públicos (sin contraseña). Al terminar la respuesta,
            // express-session guarda la sesión en la tabla sessions.
            res.json({ id_usuario: usuario.id_usuario, nombre: usuario.nombre, rol: usuario.rol });
        });
    } catch (err) {
        errorInterno(res, err, 'iniciar sesión');
    }
}

// ===== POST /api/auth/logout =====
// destroy() borra la fila de la sesión en la tabla sessions: esa cookie ya no vale para nada
export async function cerrarSesion(req, res) {
    req.session.destroy((err) => {
        if (err) {
            console.error('Error al destruir la sesión:', err.message);
            return res.status(500).json({ error: 'No se pudo cerrar la sesión.' });
        }
        res.clearCookie('aw.sid');      // mismo nombre que en la configuración de app.js
        res.json({ mensaje: 'Sesión cerrada correctamente.' });
    });
}

// ===== GET /api/auth/sesion =====
// La navbar y las páginas llaman a esta ruta para saber quién está conectado
export function verSesion(req, res) {
    res.json(req.session.usuario ?? null);
}
