// ===== Controlador de matrículas =====
import {
    obtenerMatriculasDeUsuario,
    cancelarMatricula,
    obtenerMatriculaPorId
} from '../models/matriculas.js';

function errorInterno(res, err, accion) {
    console.error(`Error al ${accion}:`, err.message);
    res.status(500).json({ error: 'Se ha producido un error en el servidor. Inténtalo más tarde.' });
}

// GET /api/matriculas/mias  — el alumno ve sus matrículas (activas y canceladas)
// El id del alumno sale de la sesión, nunca del body ni de la URL
export async function misMatriculas(req, res) {
    if (!req.session.usuario) {
        return res.status(401).json({ error: 'Debes iniciar sesión para ver tus matrículas.' });
    }
    try {
        const matriculas = await obtenerMatriculasDeUsuario(req.session.usuario.id_usuario);
        res.json(matriculas);
    } catch (err) {
        errorInterno(res, err, 'obtener las matrículas');
    }
}

// PATCH /api/matriculas/:id/cancelar  — un alumno solo puede cancelar las suyas; el admin, cualquiera
export async function cancelarMatriculaHandler(req, res) {
    if (!req.session.usuario) {
        return res.status(401).json({ error: 'Debes iniciar sesión para cancelar una matrícula.' });
    }

    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'El identificador de la matrícula no es válido.' });
    }

    try {
        const matricula = await obtenerMatriculaPorId(id);
        if (!matricula) {
            return res.status(404).json({ error: 'La matrícula no existe.' });
        }

        // Un alumno solo puede cancelar sus propias matrículas; el admin puede cancelar cualquiera
        const esAdmin = req.session.usuario.rol === 'admin';
        const esSuya = matricula.id_usuario === req.session.usuario.id_usuario;
        if (!esAdmin && !esSuya) {
            return res.status(403).json({ error: 'No puedes cancelar una matrícula que no es tuya.' });
        }

        if (matricula.estado === 'cancelada') {
            return res.status(409).json({ error: 'La matrícula ya está cancelada.' });
        }

        await cancelarMatricula(id);
        res.json({ mensaje: 'Matrícula cancelada correctamente.' });
    } catch (err) {
        errorInterno(res, err, 'cancelar la matrícula');
    }
}
