// ===== Carga del archivo .env =====
// Lee server/.env y guarda sus valores en process.env (DB_HOST, DB_USER, DB_PASS, DB_NAME, SESSION_SECRET).
// Así el servidor arranca igual con "node app.js" que con "npm start".
// Se importa el PRIMERO en app.js y en prueba-db.js: los import se ejecutan en orden, y el .env
// tiene que estar cargado antes de que config/db.js cree el pool de conexiones con esos datos.
import { existsSync } from 'node:fs';

// Ruta de server/.env calculada desde este archivo, para que funcione arranque desde la carpeta que arranque
const rutaEnv = new URL('../.env', import.meta.url);

// Si ya están cargadas (npm start usa "node --env-file=.env"), no hace falta leerlas otra vez
if (process.env.DB_NAME === undefined) {
    if (!existsSync(rutaEnv)) {
        console.error('No se encuentra el archivo server/.env con la configuración de la base de datos.');
    } else if (typeof process.loadEnvFile !== 'function') {
        // process.loadEnvFile existe desde Node 20.12
        console.error('Esta versión de Node no puede leer el .env por sí sola (hace falta Node 20.12 o superior). Arranca con: npm start');
    } else {
        process.loadEnvFile(rutaEnv);
    }
}
