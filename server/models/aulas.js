// ===== Modelo de aulas: consultas SQL sobre la tabla aulas =====
// Solo consulta: el CRUD de aulas es voluntario y no se implementa.
import pool from '../config/db.js';

const SELECT_AULAS = `
    SELECT a.id_aula, a.nombre, a.edificio, a.planta, a.capacidad, a.equipamiento, a.estado
    FROM aulas a`;

// Todas las aulas, ordenadas por nombre
export async function obtenerAulas() {
    const [filas] = await pool.query(`${SELECT_AULAS} ORDER BY a.nombre`);
    return filas;
}

// Un aula por su id (o undefined si no existe)
export async function obtenerAulaPorId(id) {
    const [filas] = await pool.query(`${SELECT_AULAS} WHERE a.id_aula = ?`, [id]);
    return filas[0];
}
