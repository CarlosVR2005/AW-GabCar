// ===== Rutas de usuarios =====
// Montadas en /api/usuarios (ver app.js)
// Solo el admin puede acceder: la comprobación la hará el middleware requiereAdmin de Carlos.
import express from 'express';
import { listarUsuarios } from '../controllers/usuarios.js';

const router = express.Router();

router.get('/', listarUsuarios);

export default router;
