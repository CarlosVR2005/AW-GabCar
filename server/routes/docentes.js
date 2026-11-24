// ===== Rutas de docentes =====
// En app.js este router se monta en /api/docentes, así que '/' aquí es /api/docentes.
// Solo consulta: el CRUD de docentes es voluntario y no se implementa.
import express from 'express';
import { listarDocentes, verDocente } from '../controllers/docentes.js';

const router = express.Router();

router.get('/', listarDocentes);
router.get('/:id', verDocente);

export default router;
