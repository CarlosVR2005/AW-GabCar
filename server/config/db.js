// ===== Conexión a MariaDB =====
// Conector: mysql2 (versión con promesas, 'mysql2/promise'). Sirve igual para MariaDB que para MySQL.
// Se crea un "pool": un grupo de conexiones abiertas que se reutilizan entre peticiones,
// en lugar de abrir y cerrar una conexión cada vez.
// Los datos de acceso NO están en el código: vienen del archivo .env, que se carga
// al arrancar (config/env.js, o la opción --env-file de los scripts de package.json).
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    // Las fechas (DATE/DATETIME) llegan como texto '2027-01-11' en lugar de objetos Date,
    // así no cambian de día al pasarlas a JSON por la diferencia horaria.
    dateStrings: true
});

// Los modelos importan este pool para hacer sus consultas.
// Con mysql2, pool.query() devuelve un array [resultado, campos]; por eso se escribe
//   const [filas] = await pool.query(sql, [valores]);
// - En un SELECT, 'filas' es el array de filas (cada fila es un objeto { columna: valor }).
// - En un INSERT/UPDATE/DELETE es un objeto con insertId, affectedRows...
export default pool;
