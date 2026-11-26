// ===== Servidor Express: punto de entrada del backend =====
// Arranca con "npm start" (o "npm run dev" para que se reinicie al guardar) desde la carpeta server/.
import express from 'express';
import session from 'express-session';
import { fileURLToPath } from 'node:url';
import rutasCursos    from './routes/cursos.js';
import rutasDocentes  from './routes/docentes.js';
import rutasAulas     from './routes/aulas.js';
import rutasAuth      from './routes/auth.js';
import rutasMatriculas from './routes/matriculas.js';
import rutasUsuarios  from './routes/usuarios.js';

const app = express();
const PUERTO = 3000;

// Middleware: convierte el cuerpo JSON de las peticiones en req.body
app.use(express.json());

// Sesiones en el servidor (no en localStorage): el secreto viene del .env
// resave: false  → no guarda la sesión si no cambió
// saveUninitialized: false → no crea sesión para peticiones sin datos de sesión (buena práctica)
app.use(session({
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

app.listen(PUERTO, () => {
    console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
});
