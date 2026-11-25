// ===== Rutas de aulas =====
// En app.js este router se monta en /api/aulas, así que '/' aquí es /api/aulas.
// Solo consulta: el CRUD de aulas es voluntario y no se implementa.
import express from 'express';
import { listarAulas, verAula } from '../controllers/aulas.js';
import { requiereLogin } from '../middlewares/auth.js';

const router = express.Router();

router.get('/', requiereLogin, listarAulas);
router.get('/:id', requiereLogin, verAula);

export default router;
