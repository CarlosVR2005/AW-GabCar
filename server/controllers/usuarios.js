// ===== Controlador de usuarios: solo para el admin =====
import { obtenerTodosLosUsuarios } from '../models/usuarios.js';

function errorInterno(res, err, accion) {
    console.error(`Error al ${accion}:`, err.message);
    res.status(500).json({ error: 'Se ha producido un error en el servidor. Inténtalo más tarde.' });
}

// GET /api/usuarios  — solo admin; la comprobación la hace el middleware requiereAdmin de Carlos
// La función devuelve los usuarios SIN el campo password (lo filtra el modelo)
export async function listarUsuarios(req, res) {
    try {
        const usuarios = await obtenerTodosLosUsuarios();
        res.json(usuarios);
    } catch (err) {
        errorInterno(res, err, 'obtener los usuarios');
    }
}
