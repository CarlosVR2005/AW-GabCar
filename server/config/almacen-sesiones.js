// ===== Almacén de sesiones en MariaDB (tabla sessions) =====
// Por defecto, express-session guarda las sesiones en la memoria del servidor (MemoryStore).
// Esta clase hace que las guarde en la tabla 'sessions' de MariaDB.
// El navegador solo tiene una cookie (aw.sid) con el identificador de la sesión, firmado con
// SESSION_SECRET; los datos de la sesión (id, nombre y rol del usuario) están en el servidor, en la tabla.
// Ventajas frente a la memoria:
//   - Las sesiones no se pierden si se reinicia el servidor.
//   - Caducan solas (columna expires) y se pueden ver y borrar desde la base de datos.
//   - El logout borra la fila: esa cookie ya no sirve aunque alguien la tenga copiada.
//
// express-session exige que un almacén tenga estos métodos, cada uno con un callback al final:
//   get(id, cb)            → leer una sesión
//   set(id, sesion, cb)    → guardarla (crearla o actualizarla)
//   destroy(id, cb)        → borrarla (logout)
//   touch(id, sesion, cb)  → renovar su caducidad mientras el usuario sigue usando la web
// El callback se llama con (error) si algo falla, o con (null, resultado) si todo va bien.
import session from 'express-session';
import pool from './db.js';

// La tabla se crea al arrancar el servidor si no existe (el mismo SQL está en data/aw_sesiones.sql)
const CREAR_TABLA = `
    CREATE TABLE IF NOT EXISTS sessions (
        session_id  VARCHAR(128) NOT NULL,
        expires     INT UNSIGNED NOT NULL,
        data        MEDIUMTEXT NOT NULL,
        CONSTRAINT pk_sessions PRIMARY KEY (session_id),
        INDEX idx_sessions_expires (expires)
    ) ENGINE=InnoDB`;

// Segundos desde el 1 de enero de 1970 ("timestamp Unix"): es lo que se guarda en expires
function ahoraEnSegundos() {
    return Math.floor(Date.now() / 1000);
}

// Momento en que caduca la sesión: el mismo que su cookie (maxAge en app.js)
function caducidad(sesion) {
    if (sesion.cookie && sesion.cookie.expires) {
        return Math.floor(new Date(sesion.cookie.expires).getTime() / 1000);
    }
    return ahoraEnSegundos() + 24 * 60 * 60;   // si la cookie no tuviera caducidad: 1 día
}

export class AlmacenSesionesMariaDB extends session.Store {

    // Se llama una vez al arrancar: crea la tabla y programa la limpieza de las sesiones caducadas
    async preparar() {
        await pool.query(CREAR_TABLA);
        await this.borrarCaducadas();
        // Cada 15 minutos. unref(): este temporizador no impide que Node pueda terminar
        setInterval(() => this.borrarCaducadas().catch(() => {}), 15 * 60 * 1000).unref();
    }

    async borrarCaducadas() {
        await pool.query('DELETE FROM sessions WHERE expires < ?', [ahoraEnSegundos()]);
    }

    // Leer una sesión. Si no existe o ya ha caducado se devuelve null (para express-session: "no hay sesión")
    async get(id, callback = () => {}) {
        let sesion = null;
        try {
            const [filas] = await pool.query(
                'SELECT data FROM sessions WHERE session_id = ? AND expires >= ?',
                [id, ahoraEnSegundos()]
            );
            if (filas.length > 0) {
                sesion = JSON.parse(filas[0].data);   // en la tabla se guarda como texto JSON
            }
        } catch (err) {
            return callback(err);
        }
        callback(null, sesion);
    }

    // Guardar una sesión: si ya existe esa fila (misma clave primaria), se actualiza en vez de insertar otra
    async set(id, sesion, callback = () => {}) {
        try {
            await pool.query(
                `INSERT INTO sessions (session_id, expires, data) VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE expires = VALUES(expires), data = VALUES(data)`,
                [id, caducidad(sesion), JSON.stringify(sesion)]
            );
        } catch (err) {
            return callback(err);
        }
        callback(null);
    }

    // Borrar una sesión (logout, o al cambiar de identificador en el login)
    async destroy(id, callback = () => {}) {
        try {
            await pool.query('DELETE FROM sessions WHERE session_id = ?', [id]);
        } catch (err) {
            return callback(err);
        }
        callback(null);
    }

    // Renovar la caducidad sin cambiar los datos
    async touch(id, sesion, callback = () => {}) {
        try {
            await pool.query('UPDATE sessions SET expires = ? WHERE session_id = ?', [caducidad(sesion), id]);
        } catch (err) {
            return callback(err);
        }
        callback(null);
    }
}
