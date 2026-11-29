// ===== Middlewares de permisos =====
// Un middleware es una función (req, res, next) que se ejecuta ANTES de la ruta.
// Si todo está bien llama a next() y la petición sigue; si no, responde con un error y la ruta no se ejecuta.
// Es el mismo patrón que requiereLogin del Tema 5.2, pero como esto es una API
// respondemos con un código y un JSON en lugar de redirigir a /login.
// El usuario se guarda en la sesión al hacer login: req.session.usuario = { id_usuario, nombre, rol }

import { estaUsuarioActivo } from '../models/usuarios.js';

// Se ejecuta en todas las peticiones a /api (ver app.js), antes que los demás middlewares.
// La sesión es una "foto" del momento del login: si después se desactiva la cuenta en la BD,
// aquí se quita el usuario de la sesión y la petición sigue como la de alguien sin sesión.
export async function revalidarSesion(req, res, next) {
    try {
        if (req.session.usuario && !(await estaUsuarioActivo(req.session.usuario.id_usuario))) {
            delete req.session.usuario;
        }
        next();
    } catch (err) {
        console.error('Error al comprobar la sesión:', err.message);
        res.status(500).json({ error: 'Se ha producido un error en el servidor. Inténtalo más tarde.' });
    }
}

// Exige haber iniciado sesión (cualquier rol)
export function requiereLogin(req, res, next) {
    if (req.session.usuario) {
        return next();
    }
    res.status(401).json({ error: 'Debes iniciar sesión.' });
}

// Exige sesión y rol 'admin'
export function requiereAdmin(req, res, next) {
    if (!req.session.usuario) {
        return res.status(401).json({ error: 'Debes iniciar sesión.' });
    }
    if (req.session.usuario.rol !== 'admin') {
        return res.status(403).json({ error: 'No tienes permiso para realizar esta acción.' });
    }
    next();
}

// Exige sesión y rol 'alumno' (por ejemplo, para matricularse)
export function requiereAlumno(req, res, next) {
    if (!req.session.usuario) {
        return res.status(401).json({ error: 'Debes iniciar sesión.' });
    }
    if (req.session.usuario.rol !== 'alumno') {
        return res.status(403).json({ error: 'Esta acción solo está disponible para alumnos.' });
    }
    next();
}
