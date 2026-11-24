// ===== Rutas de matrículas =====
// Montadas en /api/matriculas (ver app.js)
// NOTA: POST / (alta y reactivación) lo implementa Carlos con transacción y FOR UPDATE.
import express from 'express';
import { misMatriculas, cancelarMatriculaHandler } from '../controllers/matriculas.js';

const router = express.Router();

// El alumno consulta sus matrículas
router.get('/mias', misMatriculas);

// El alumno cancela una propia; el admin puede cancelar cualquiera
router.patch('/:id/cancelar', cancelarMatriculaHandler);

export default router;
