// ===== Controlador de aulas: recibe la petición, llama al modelo y responde en JSON =====
import { obtenerAulas, obtenerAulaPorId } from '../models/aulas.js';

function enteroPositivo(valor) {
    const n = Number(valor);
    if (valor === '' || valor === null || !Number.isInteger(n) || n <= 0) {
        return null;
    }
    return n;
}

function errorInterno(res, err, accion) {
    console.error(`Error al ${accion}:`, err.message);
    res.status(500).json({ error: 'Se ha producido un error en el servidor. Inténtalo más tarde.' });
}

// GET /api/aulas
export async function listarAulas(req, res) {
    try {
        const aulas = await obtenerAulas();
        res.json(aulas);
    } catch (err) {
        errorInterno(res, err, 'obtener las aulas');
    }
}

// GET /api/aulas/:id
export async function verAula(req, res) {
    const id = enteroPositivo(req.params.id);
    if (id === null) {
        return res.status(400).json({ error: 'El identificador del aula no es válido.' });
    }
    try {
        const aula = await obtenerAulaPorId(id);
        if (!aula) {
            return res.status(404).json({ error: 'El aula no existe.' });
        }
        res.json(aula);
    } catch (err) {
        errorInterno(res, err, 'obtener el aula');
    }
}
