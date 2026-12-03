// ===== Servidor Express: punto de entrada del backend =====
// Arranca con "node app.js" o "npm start" (o "npm run dev" para que se reinicie al guardar) desde la carpeta server/.
import './config/env.js';   // lo primero: carga el .env antes de que nada use sus datos
import express from 'express';
import session from 'express-session';
import { fileURLToPath } from 'node:url';
import rutasCursos    from './routes/cursos.js';
import rutasDocentes  from './routes/docentes.js';
import rutasAulas     from './routes/aulas.js';
import rutasAuth      from './routes/auth.js';
import rutasMatriculas from './routes/matriculas.js';
import rutasUsuarios  from './routes/usuarios.js';
import { revalidarSesion } from './middlewares/auth.js';
import { AlmacenSesionesMariaDB } from './config/almacen-sesiones.js';

const app = express();
const PUERTO = 3000;

// Middleware: convierte el cuerpo JSON de las peticiones en req.body
app.use(express.json());

// Sesiones en el servidor (no en localStorage), guardadas en la tabla 'sessions' de MariaDB.
// Al arrancar se crea la tabla si no existe. Si falla (por ejemplo, MariaDB está apagado), el servidor
// arranca igualmente y las peticiones que usen la base de datos responderán con error 500.
const almacenSesiones = new AlmacenSesionesMariaDB();
try {
    await almacenSesiones.preparar();
} catch (err) {
    console.error('No se ha podido preparar la tabla sessions:', err.code ?? err.name);
}

// store: dónde se guardan las sesiones (nuestra tabla); el secreto para firmar la cookie viene del .env
// resave: false  → no guarda la sesión si no cambió
// saveUninitialized: false → no crea sesión para peticiones sin datos de sesión (buena práctica)
app.use(session({
    store: almacenSesiones,
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    // Nombre propio de la cookie (por defecto es "connect.sid", que delata que usamos Express).
    // Si se cambia, hay que cambiarlo también en el logout (controllers/auth.js)
    name: 'aw.sid',
    cookie: {
        httpOnly: true,         // la cookie no es accesible desde JavaScript del cliente
        sameSite: 'lax',        // protección básica CSRF
        maxAge: 8 * 60 * 60 * 1000  // 8 horas en milisegundos
    }
}));

// El servidor también sirve el frontend (la carpeta client/). Así la web y la API
// están en el mismo origen: se abre todo en http://localhost:3000
const carpetaCliente = fileURLToPath(new URL('../client', import.meta.url));
app.use(express.static(carpetaCliente));

// Antes de cualquier ruta de la API: si la cuenta de la sesión ya no está activa, se olvida el usuario
app.use('/api', revalidarSesion);

// Rutas de la API
// IMPORTANTE: el orden importa. Las rutas más específicas van antes del 404 de /api.
app.use('/api/auth',       rutasAuth);
app.use('/api/cursos',     rutasCursos);
app.use('/api/docentes',   rutasDocentes);
app.use('/api/aulas',      rutasAulas);
app.use('/api/matriculas', rutasMatriculas);
app.use('/api/usuarios',   rutasUsuarios);

// Cualquier otra ruta de la API que no exista: 404 en JSON
app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada.' });
});

// Manejador de errores: recoge los errores que no llegan a los controladores, por ejemplo
// un body con JSON mal formado (400) o demasiado grande (413), que lanza express.json().
// Sin él, Express respondería con su página de error, que incluye la traza y rutas internas.
// Express lo reconoce como manejador de errores porque tiene 4 parámetros (err, req, res, next).
app.use((err, req, res, next) => {
    console.error('Error no controlado:', err.type ?? err.name);   // sin err.message: puede incluir trozos del body
    if (res.headersSent) {
        return next(err);
    }
    if (err.status === 413) {
        return res.status(413).json({ error: 'Los datos enviados son demasiado grandes.' });
    }
    if (err.status >= 400 && err.status < 500) {
        return res.status(400).json({ error: 'Los datos enviados no tienen un formato válido.' });
    }
    res.status(500).json({ error: 'Se ha producido un error en el servidor. Inténtalo más tarde.' });
});

app.listen(PUERTO, () => {
    console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
});
