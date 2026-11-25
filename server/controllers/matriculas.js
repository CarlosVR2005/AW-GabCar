// ===== Controlador de matrículas =====
// El acceso (sesión y rol) lo comprueban los middlewares de las rutas (middlewares/auth.js).
// Aquí: validar los datos, aplicar las reglas y elegir la respuesta.
import {
    obtenerMatriculasDeUsuario,
    cancelarMatricula,
    obtenerMatriculaPorId,
    crearMatricula,
    reactivarMatricula,
    obtenerTodasLasMatriculas
} from '../models/matriculas.js';

function errorInterno(res, err, accion) {
    console.error(`Error al ${accion}:`, err.message);
    res.status(500).json({ error: 'Se ha producido un error en el servidor. Inténtalo más tarde.' });
}

// Cada motivo de rechazo del modelo tiene su código HTTP y su mensaje
const MOTIVOS = {
    CURSO_NO_EXISTE:      { estado: 404, error: 'El curso no existe.' },
    CURSO_INACTIVO:       { estado: 409, error: 'El curso no está disponible para matricularse.' },
    SIN_PLAZAS:           { estado: 409, error: 'El curso no tiene plazas libres.' },
    YA_MATRICULADO:       { estado: 409, error: 'Ya estás matriculado en este curso.' },
    MATRICULA_CANCELADA:  { estado: 409, error: 'Ya tuviste una matrícula en este curso. Reactívala desde Mis matrículas.' },
    YA_ACTIVA:            { estado: 409, error: 'La matrícula ya está activa.' },
    MATRICULA_NO_EXISTE:  { estado: 404, error: 'La matrícula no existe.' },
    USUARIO_NO_VALIDO:    { estado: 403, error: 'Tu cuenta no puede matricularse en cursos.' }
};

function responderMotivo(res, motivo) {
    const { estado, error } = MOTIVOS[motivo];
    res.status(estado).json({ error });
}

// GET /api/matriculas/mias  — el alumno ve sus matrículas (activas y canceladas)
// El id del alumno sale de la sesión, nunca del body ni de la URL
export async function misMatriculas(req, res) {
    try {
        const matriculas = await obtenerMatriculasDeUsuario(req.session.usuario.id_usuario);
        res.json(matriculas);
    } catch (err) {
        errorInterno(res, err, 'obtener las matrículas');
    }
}

// GET /api/matriculas  — solo admin: todas las matrículas. Filtro opcional: ?estado=activa o ?estado=cancelada
export async function listarMatriculas(req, res) {
    const { estado } = req.query;
    if (estado !== undefined && estado !== 'activa' && estado !== 'cancelada') {
        return res.status(400).json({
            error: 'Revisa los datos.',
            errores: { estado: "El estado debe ser 'activa' o 'cancelada'." }
        });
    }

    try {
        const matriculas = await obtenerTodasLasMatriculas(estado);
        res.json(matriculas);
    } catch (err) {
        errorInterno(res, err, 'obtener todas las matrículas');
    }
}

// POST /api/matriculas  — el alumno se matricula en un curso. Body: { id_curso }
export async function altaMatricula(req, res) {
    const id_curso = Number(req.body.id_curso);
    if (!Number.isInteger(id_curso) || id_curso <= 0) {
        return res.status(400).json({
            error: 'Revisa los datos.',
            errores: { id_curso: 'El curso no es válido.' }
        });
    }

    try {
        const resultado = await crearMatricula(req.session.usuario.id_usuario, id_curso);
        if (resultado.motivo) {
            return responderMotivo(res, resultado.motivo);
        }
        res.status(201).json({ id_matricula: resultado.id_matricula, mensaje: 'Matrícula realizada correctamente.' });
    } catch (err) {
        errorInterno(res, err, 'crear la matrícula');
    }
}

// PATCH /api/matriculas/:id  — cambia el estado. Body: { estado: 'cancelada' | 'activa' }
// Un alumno solo puede cambiar las suyas; el admin, cualquiera
export async function cambiarEstadoMatricula(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'El identificador de la matrícula no es válido.' });
    }

    const { estado } = req.body;
    if (estado !== 'cancelada' && estado !== 'activa') {
        return res.status(400).json({
            error: 'Revisa los datos.',
            errores: { estado: "El estado debe ser 'activa' o 'cancelada'." }
        });
    }

    try {
        const matricula = await obtenerMatriculaPorId(id);
        if (!matricula) {
            return responderMotivo(res, 'MATRICULA_NO_EXISTE');
        }

        const esAdmin = req.session.usuario.rol === 'admin';
        const esSuya = matricula.id_usuario === req.session.usuario.id_usuario;
        if (!esAdmin && !esSuya) {
            return res.status(403).json({ error: 'No puedes modificar una matrícula que no es tuya.' });
        }

        if (estado === 'cancelada') {
            if (matricula.estado === 'cancelada') {
                return res.status(409).json({ error: 'La matrícula ya está cancelada.' });
            }
            await cancelarMatricula(id);
            return res.json({ mensaje: 'Matrícula cancelada correctamente.' });
        }

        // estado === 'activa': reactivar (comprueba curso activo y plazas dentro de una transacción)
        const resultado = await reactivarMatricula(id);
        if (resultado.motivo) {
            return responderMotivo(res, resultado.motivo);
        }
        res.json({ mensaje: 'Matrícula reactivada correctamente.' });
    } catch (err) {
        errorInterno(res, err, 'cambiar el estado de la matrícula');
    }
}
