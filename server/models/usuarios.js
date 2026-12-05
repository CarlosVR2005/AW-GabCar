// ===== Modelo de usuarios: consultas SQL sobre la tabla usuarios =====
import pool from '../config/db.js';

// Busca un usuario por email (para login y para comprobar unicidad en el registro)
export async function obtenerUsuarioPorEmail(email) {
    const [filas] = await pool.query(
        'SELECT id_usuario, nombre, email, password, rol, activo FROM usuarios WHERE email = ?',
        [email]
    );
    return filas[0];
}

// ¿La cuenta sigue existiendo y activa? Se usa para revalidar la sesión en cada petición
export async function estaUsuarioActivo(id_usuario) {
    const [filas] = await pool.query('SELECT activo FROM usuarios WHERE id_usuario = ?', [id_usuario]);
    return filas.length > 0 && Boolean(filas[0].activo);
}

// Crea un usuario nuevo y devuelve su id
export async function crearUsuario(datos) {
    const [resultado] = await pool.query(
        `INSERT INTO usuarios (nombre, email, password, rol)
         VALUES (?, ?, ?, 'alumno')`,
        [datos.nombre, datos.email, datos.password]
    );
    return resultado.insertId;
}

// Lista todos los usuarios SIN el campo password (para el panel del admin)
export async function obtenerTodosLosUsuarios() {
    const [filas] = await pool.query(
        `SELECT id_usuario, nombre, email, rol, fecha_registro, activo
         FROM usuarios
         ORDER BY fecha_registro DESC`
    );
    return filas;
}
