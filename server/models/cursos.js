// ===== Modelo de cursos: consultas SQL sobre la tabla cursos =====
// Aquí solo se habla con la base de datos. Las consultas van parametrizadas (?) cuando reciben datos.
import pool from '../config/db.js';

// Parte común de las consultas de lectura: cada curso con el nombre de su docente y de su aula (JOIN)
// y cuántas plazas están ocupadas (matrículas en estado 'activa').
const SELECT_CURSOS = `
    SELECT c.id_curso, c.nombre, c.descripcion, c.fecha_inicio, c.fecha_fin, c.horario,
           c.plazas, c.imagen, c.estado,
           c.id_docente, d.nombre AS docente,
           c.id_aula, a.nombre AS aula,
           (SELECT COUNT(*) FROM matriculas m
             WHERE m.id_curso = c.id_curso AND m.estado = 'activa') AS plazas_ocupadas
    FROM cursos c
    JOIN docentes d ON d.id_docente = c.id_docente
    JOIN aulas a ON a.id_aula = c.id_aula`;

// Catálogo: todos los cursos, ordenados por fecha de inicio
export async function obtenerCursos() {
    return await pool.query(`${SELECT_CURSOS} ORDER BY c.fecha_inicio`);
}

// Un curso por su id (o undefined si no existe)
export async function obtenerCursoPorId(id) {
    const filas = await pool.query(`${SELECT_CURSOS} WHERE c.id_curso = ?`, [id]);
    return filas[0];
}

// Alta: devuelve el id que MariaDB le ha dado al curso nuevo
export async function crearCurso(curso) {
    const resultado = await pool.query(
        `INSERT INTO cursos (id_docente, id_aula, nombre, descripcion, fecha_inicio, fecha_fin,
                             horario, plazas, imagen, estado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [curso.id_docente, curso.id_aula, curso.nombre, curso.descripcion, curso.fecha_inicio,
            curso.fecha_fin, curso.horario, curso.plazas, curso.imagen, curso.estado]
    );
    return resultado.insertId;
}

// Modificación de todos los campos de un curso
export async function actualizarCurso(id, curso) {
    await pool.query(
        `UPDATE cursos
         SET id_docente = ?, id_aula = ?, nombre = ?, descripcion = ?, fecha_inicio = ?, fecha_fin = ?,
             horario = ?, plazas = ?, imagen = ?, estado = ?
         WHERE id_curso = ?`,
        [curso.id_docente, curso.id_aula, curso.nombre, curso.descripcion, curso.fecha_inicio,
            curso.fecha_fin, curso.horario, curso.plazas, curso.imagen, curso.estado, id]
    );
}

export async function borrarCurso(id) {
    await pool.query('DELETE FROM cursos WHERE id_curso = ?', [id]);
}

// ===== Consultas auxiliares para validar un curso antes de guardarlo =====

// Cuántas matrículas tiene un curso (activas o canceladas): si tiene alguna, no se puede borrar
export async function contarMatriculasCurso(id) {
    const filas = await pool.query('SELECT COUNT(*) AS total FROM matriculas WHERE id_curso = ?', [id]);
    return filas[0].total;
}

// ¿Hay otro curso con ese nombre? (al editar, se excluye el propio curso; al crear se pasa 0)
// La comparación no distingue mayúsculas porque la tabla usa el cotejamiento utf8mb4_unicode_ci
export async function existeOtroCursoConNombre(nombre, idExcluido) {
    const filas = await pool.query(
        'SELECT COUNT(*) AS total FROM cursos WHERE nombre = ? AND id_curso <> ?',
        [nombre, idExcluido]
    );
    return filas[0].total > 0;
}

// Devuelve el docente (para comprobar que está activo) o undefined si no existe
export async function obtenerDocente(id) {
    const filas = await pool.query('SELECT id_docente, activo FROM docentes WHERE id_docente = ?', [id]);
    return filas[0];
}

// Devuelve el aula (para comprobar su estado y su capacidad) o undefined si no existe
export async function obtenerAula(id) {
    const filas = await pool.query('SELECT id_aula, nombre, capacidad, estado FROM aulas WHERE id_aula = ?', [id]);
    return filas[0];
}
