// ===== Prueba de la conexión a MariaDB =====
// Ejecutar desde server/ con: npm run prueba-db
// Si todo va bien, muestra cuántas filas hay en cada tabla del modelo oficial.
import pool from './config/db.js';

const TABLAS = ['usuarios', 'docentes', 'aulas', 'cursos', 'matriculas'];

try {
    for (const tabla of TABLAS) {
        // El nombre de una tabla no puede ir como parámetro (?); aquí sale de la lista fija de arriba
        const filas = await pool.query(`SELECT COUNT(*) AS total FROM ${tabla}`);
        console.log(`${tabla}: ${filas[0].total} filas`);
    }
    console.log('Conexión con MariaDB correcta.');
} catch (err) {
    console.error('Error de base de datos:', err.message);
} finally {
    await pool.end();   // cierra el pool para que el script termine
}
