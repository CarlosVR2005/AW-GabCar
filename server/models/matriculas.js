// ===== Modelo de matrículas: consultas SQL sobre la tabla matriculas =====
import pool from '../config/db.js';

// Matrículas de un alumno concreto, con el nombre del curso
export async function obtenerMatriculasDeUsuario(id_usuario) {
    const [filas] = await pool.query(
        `SELECT m.id_matricula, m.id_curso, m.fecha_matricula, m.estado,
                c.nombre AS nombre_curso
         FROM matriculas m
         JOIN cursos c ON c.id_curso = m.id_curso
         WHERE m.id_usuario = ?
         ORDER BY m.fecha_matricula DESC`,
        [id_usuario]
    );
    return filas;
}

// Cancela una matrícula: UPDATE estado = 'cancelada' (nunca DELETE)
export async function cancelarMatricula(id_matricula) {
    await pool.query(
        "UPDATE matriculas SET estado = 'cancelada' WHERE id_matricula = ?",
        [id_matricula]
    );
}

// ----- Alta y reactivación: comprueban las plazas dentro de una TRANSACCIÓN -----
// Problema: si dos alumnos se matriculan a la vez en la última plaza, los dos podrían ver "queda 1"
// y entrar los dos. Solución: una transacción (beginTransaction ... commit) y bloquear la fila del
// curso con SELECT ... FOR UPDATE: el segundo alumno espera a que termine el primero y ya ve el curso lleno.
// Las plazas ocupadas se cuentan SOLO con matrículas en estado 'activa'.
// Estas funciones devuelven { motivo } si no se puede, o { id_matricula } si se ha hecho.
// Usan getConnection() y release() en finally, como en el Tema 5.1.

// Bloquea el curso y comprueba que existe, está activo y tiene plazas libres. Devuelve el motivo del fallo o null.
async function comprobarCursoConPlazas(conn, id_curso) {
    const [cursos] = await conn.query(
        'SELECT estado, plazas FROM cursos WHERE id_curso = ? FOR UPDATE',
        [id_curso]
    );
    if (cursos.length === 0) {
        return 'CURSO_NO_EXISTE';
    }
    if (cursos[0].estado !== 'activo') {
        return 'CURSO_INACTIVO';
    }
    const [filas] = await conn.query(
        "SELECT COUNT(*) AS ocupadas FROM matriculas WHERE id_curso = ? AND estado = 'activa'",
        [id_curso]
    );
    if (filas[0].ocupadas >= cursos[0].plazas) {
        return 'SIN_PLAZAS';
    }
    return null;
}

// Comprueba que el usuario existe, está activo y es alumno
async function usuarioPuedeMatricularse(conn, id_usuario) {
    const [usuarios] = await conn.query(
        'SELECT rol, activo FROM usuarios WHERE id_usuario = ?',
        [id_usuario]
    );
    return usuarios.length > 0 && usuarios[0].activo && usuarios[0].rol === 'alumno';
}

// Crea una matrícula nueva (INSERT). Si ya existe la pareja usuario-curso no inserta otra fila.
export async function crearMatricula(id_usuario, id_curso) {
    let conn;
    try {
        conn = await pool.getConnection();
        await conn.beginTransaction();

        const motivoCurso = await comprobarCursoConPlazas(conn, id_curso);
        // Un curso que no existe o está inactivo se rechaza ya; "sin plazas" se decide después de ver si ya estaba matriculado
        if (motivoCurso === 'CURSO_NO_EXISTE' || motivoCurso === 'CURSO_INACTIVO') {
            await conn.rollback();
            return { motivo: motivoCurso };
        }

        if (!await usuarioPuedeMatricularse(conn, id_usuario)) {
            await conn.rollback();
            return { motivo: 'USUARIO_NO_VALIDO' };
        }

        const [existentes] = await conn.query(
            'SELECT estado FROM matriculas WHERE id_usuario = ? AND id_curso = ?',
            [id_usuario, id_curso]
        );
        if (existentes.length > 0) {
            await conn.rollback();
            return { motivo: existentes[0].estado === 'activa' ? 'YA_MATRICULADO' : 'MATRICULA_CANCELADA' };
        }

        if (motivoCurso === 'SIN_PLAZAS') {
            await conn.rollback();
            return { motivo: 'SIN_PLAZAS' };
        }

        const [resultado] = await conn.query(
            'INSERT INTO matriculas (id_usuario, id_curso) VALUES (?, ?)',
            [id_usuario, id_curso]
        );
        await conn.commit();
        // insertId: el id que MariaDB ha dado a la matrícula nueva
        return { id_matricula: resultado.insertId };
    } catch (err) {
        if (conn) {
            await conn.rollback();
        }
        throw err;
    } finally {
        if (conn) {
            conn.release();
        }
    }
}

// Reactiva una matrícula cancelada (UPDATE, nunca un segundo INSERT) y actualiza la fecha de matrícula
export async function reactivarMatricula(id_matricula) {
    let conn;
    try {
        conn = await pool.getConnection();
        await conn.beginTransaction();

        const [matriculas] = await conn.query(
            'SELECT id_usuario, id_curso, estado FROM matriculas WHERE id_matricula = ? FOR UPDATE',
            [id_matricula]
        );
        if (matriculas.length === 0) {
            await conn.rollback();
            return { motivo: 'MATRICULA_NO_EXISTE' };
        }
        if (matriculas[0].estado === 'activa') {
            await conn.rollback();
            return { motivo: 'YA_ACTIVA' };
        }

        const motivoCurso = await comprobarCursoConPlazas(conn, matriculas[0].id_curso);
        if (motivoCurso) {
            await conn.rollback();
            return { motivo: motivoCurso };
        }

        if (!await usuarioPuedeMatricularse(conn, matriculas[0].id_usuario)) {
            await conn.rollback();
            return { motivo: 'USUARIO_NO_VALIDO' };
        }

        await conn.query(
            "UPDATE matriculas SET estado = 'activa', fecha_matricula = NOW() WHERE id_matricula = ?",
            [id_matricula]
        );
        await conn.commit();
        return { id_matricula };
    } catch (err) {
        if (conn) {
            await conn.rollback();
        }
        throw err;
    } finally {
        if (conn) {
            conn.release();
        }
    }
}

// Devuelve una matrícula por su id (para comprobar que pertenece al alumno)
export async function obtenerMatriculaPorId(id_matricula) {
    const [filas] = await pool.query(
        'SELECT id_matricula, id_usuario, id_curso, estado FROM matriculas WHERE id_matricula = ?',
        [id_matricula]
    );
    return filas[0];
}

// Todas las matrículas (para el admin), con nombre de alumno y de curso.
// Si se indica un estado ('activa' o 'cancelada') solo devuelve las de ese estado.
export async function obtenerTodasLasMatriculas(estado) {
    let sql = `SELECT m.id_matricula, m.id_usuario, m.id_curso, m.fecha_matricula, m.estado,
                      u.nombre AS nombre_usuario, u.email,
                      c.nombre AS nombre_curso
               FROM matriculas m
               JOIN usuarios u ON u.id_usuario = m.id_usuario
               JOIN cursos c ON c.id_curso = m.id_curso`;
    const parametros = [];
    if (estado) {
        sql += ' WHERE m.estado = ?';
        parametros.push(estado);
    }
    sql += ' ORDER BY m.fecha_matricula DESC';
    const [filas] = await pool.query(sql, parametros);
    return filas;
}
