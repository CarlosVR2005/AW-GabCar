// ===== Rutas de autenticación =====
// Montadas en /api/auth (ver app.js)
import express from 'express';
import { registrarUsuario, iniciarSesion, cerrarSesion, verSesion } from '../controllers/auth.js';

const router = express.Router();

router.post('/registro', registrarUsuario);
router.post('/login',    iniciarSesion);
router.post('/logout',   cerrarSesion);
router.get('/sesion',    verSesion);

export default router;
