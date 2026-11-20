// ===== Servidor Express: punto de entrada del backend =====
// Arranca con "npm start" (o "npm run dev" para que se reinicie al guardar) desde la carpeta server/.
import express from 'express';
import { fileURLToPath } from 'node:url';
import rutasCursos from './routes/cursos.js';

const app = express();
const PUERTO = 3000;

// Middleware: convierte el cuerpo JSON de las peticiones en req.body
app.use(express.json());

// El servidor también sirve el frontend (la carpeta client/). Así la web y la API
// están en el mismo origen: se abre todo en http://localhost:3000
const carpetaCliente = fileURLToPath(new URL('../client', import.meta.url));
app.use(express.static(carpetaCliente));

// Rutas de la API
app.use('/api/cursos', rutasCursos);

// Cualquier otra ruta de la API que no exista: 404 en JSON
app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada.' });
});

app.listen(PUERTO, () => {
    console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
});
