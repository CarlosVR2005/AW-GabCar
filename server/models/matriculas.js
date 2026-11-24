// ===== Modelo de matrículas: consultas SQL sobre la tabla matriculas =====
import pool from '../config/db.js';

// Matrículas de un alumno concreto, con el nombre del curso
export async function obtenerMatriculasDeUsuario(id_usuario) {
    return await pool.query(
        `SELECT m.id_matricula, m.id_curso, m.fecha_matricula, m.estado,
                c.nombre AS nombre_curso
         FROM matriculas m
         JOIN cursos c ON c.id_curso = m.id_curso
         WHERE m.id_usuario = ?
         ORDER BY m.fecha_matricula DESC`,
        [id_usuario]
    );
}

// Cancela una matrícula: UPDATE estado = 'cancelada' (nunca DELETE)
export async function cancelarMatricula(id_matricula) {
    await pool.query(
        "UPDATE matriculas SET estado = 'cancelada' WHERE id_matricula = ?",
        [id_matricula]
    );
}

// Devuelve una matrícula por su id (para comprobar que pertenece al alumno)
export async function obtenerMatriculaPorId(id_matricula) {
    const filas = await pool.query(
        'SELECT id_matricula, id_usuario, id_curso, estado FROM matriculas WHERE id_matricula = ?',
        [id_matricula]
    );
    return filas[0];
}

// Todas las matrículas (para el admin), con nombre de alumno y de curso
export async function obtenerTodasLasMatriculas() {
    return await pool.query(
        `SELECT m.id_matricula, m.id_usuario, m.id_curso, m.fecha_matricula, m.estado,
                u.nombre AS nombre_usuario, u.email,
                c.nombre AS nombre_curso
         FROM matriculas m
         JOIN usuarios u ON u.id_usuario = m.id_usuario
         JOIN cursos c ON c.id_curso = m.id_curso
         ORDER BY m.fecha_matricula DESC`
    );
}
