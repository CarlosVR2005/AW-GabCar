// ===== Controlador de docentes: recibe la petición, llama al modelo y responde en JSON =====
import { obtenerDocentes, obtenerDocentePorId } from '../models/docentes.js';

// Convierte un valor en entero positivo, o devuelve null
function enteroPositivo(valor) {
    const n = Number(valor);
    if (valor === '' || valor === null || !Number.isInteger(n) || n <= 0) {
        return null;
    }
    return n;
}

// El detalle técnico solo se ve en la consola del servidor; al cliente, un mensaje genérico
function errorInterno(res, err, accion) {
    console.error(`Error al ${accion}:`, err.message);
    res.status(500).json({ error: 'Se ha producido un error en el servidor. Inténtalo más tarde.' });
}

// GET /api/docentes
export async function listarDocentes(req, res) {
    try {
        const docentes = await obtenerDocentes();
        res.json(docentes);
    } catch (err) {
        errorInterno(res, err, 'obtener los docentes');
    }
}

// GET /api/docentes/:id
export async function verDocente(req, res) {
    const id = enteroPositivo(req.params.id);
    if (id === null) {
        return res.status(400).json({ error: 'El identificador del docente no es válido.' });
    }
    try {
        const docente = await obtenerDocentePorId(id);
        if (!docente) {
            return res.status(404).json({ error: 'El docente no existe.' });
        }
        res.json(docente);
    } catch (err) {
        errorInterno(res, err, 'obtener el docente');
    }
}
