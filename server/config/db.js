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
    database: process.env.DB_NAME,
    // Las fechas (DATE/DATETIME) llegan como texto '2027-01-11' en lugar de objetos Date,
    // así no cambian de día al pasarlas a JSON por la diferencia horaria.
    dateStrings: true,
    // COUNT(*) y los id autogenerados son BIGINT: se devuelven como números normales de JS
    // (si no, llegarían como BigInt y JSON.stringify daría error).
    bigIntAsNumber: true
});

// Los modelos importan este pool para hacer sus consultas: await pool.query(sql, [valores])
export default pool;
