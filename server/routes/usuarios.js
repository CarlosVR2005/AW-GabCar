// ===== Rutas de usuarios =====
// Montadas en /api/usuarios (ver app.js)
// Solo el admin puede acceder (middleware requiereAdmin).
import express from 'express';
import { listarUsuarios } from '../controllers/usuarios.js';
import { requiereAdmin } from '../middlewares/auth.js';

const router = express.Router();

router.get('/', requiereAdmin, listarUsuarios);

export default router;
