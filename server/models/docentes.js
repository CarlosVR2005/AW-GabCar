// ===== Modelo de docentes: consultas SQL sobre la tabla docentes =====
// Solo consulta: el CRUD de docentes es voluntario y no se implementa.
import pool from '../config/db.js';

// Consulta base: todos los datos de cada docente
const SELECT_DOCENTES = `
    SELECT d.id_docente, d.nombre, d.email, d.especialidad, d.telefono, d.foto, d.activo
    FROM docentes d`;

// Lista de cursos de un docente: solo id y nombre, para mostrar en la ficha
const SELECT_CURSOS_DOCENTE = `
    SELECT c.id_curso, c.nombre
    FROM cursos c
    WHERE c.id_docente = ?
    ORDER BY c.fecha_inicio`;

// Todos los docentes, cada uno con su array 'cursos'
export async function obtenerDocentes() {
    const [docentes] = await pool.query(`${SELECT_DOCENTES} ORDER BY d.nombre`);
    // Enriquecer cada docente con sus cursos (una consulta por docente, lista pequeña)
    for (const docente of docentes) {
        const [cursos] = await pool.query(SELECT_CURSOS_DOCENTE, [docente.id_docente]);
        docente.cursos = cursos;
    }
    return docentes;
}

// Un docente por su id, con sus cursos (o undefined si no existe)
export async function obtenerDocentePorId(id) {
    const [filas] = await pool.query(`${SELECT_DOCENTES} WHERE d.id_docente = ?`, [id]);
    if (!filas[0]) {
        return undefined;
    }
    const docente = filas[0];
    const [cursos] = await pool.query(SELECT_CURSOS_DOCENTE, [id]);
    docente.cursos = cursos;
    return docente;
}
