// ===== Conexión a MariaDB =====
// Se crea un "pool": un grupo de conexiones abiertas que se reutilizan entre peticiones,
// en lugar de abrir y cerrar una conexión cada vez.
// Los datos de acceso NO están en el código: vienen del archivo .env, que Node carga
// al arrancar con la opción --env-file (ver los scripts de package.json).
import mariadb from 'mariadb';

const pool = mariadb.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
});

// Los modelos importan este pool para hacer sus consultas: await pool.query(sql, [valores])
export default pool;
