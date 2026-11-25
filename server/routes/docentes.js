// ===== Rutas de docentes =====
// En app.js este router se monta en /api/docentes, así que '/' aquí es /api/docentes.
// Solo consulta: el CRUD de docentes es voluntario y no se implementa.
import express from 'express';
import { listarDocentes, verDocente } from '../controllers/docentes.js';
import { requiereLogin } from '../middlewares/auth.js';

const router = express.Router();

router.get('/', requiereLogin, listarDocentes);
router.get('/:id', requiereLogin, verDocente);

export default router;
