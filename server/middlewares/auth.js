// ===== Middlewares de permisos =====
// Un middleware es una función (req, res, next) que se ejecuta ANTES de la ruta.
// Si todo está bien llama a next() y la petición sigue; si no, responde con un error y la ruta no se ejecuta.
// Es el mismo patrón que requiereLogin del Tema 5.2, pero como esto es una API
// respondemos con un código y un JSON en lugar de redirigir a /login.
// El usuario se guarda en la sesión al hacer login: req.session.usuario = { id_usuario, nombre, rol }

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
