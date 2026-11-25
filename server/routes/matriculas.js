// ===== Rutas de matrículas =====
// Montadas en /api/matriculas (ver app.js)
import express from 'express';
import { listarMatriculas, misMatriculas, altaMatricula, cambiarEstadoMatricula } from '../controllers/matriculas.js';
import { requiereLogin, requiereAdmin, requiereAlumno } from '../middlewares/auth.js';

const router = express.Router();

// El admin consulta todas las matrículas (opcional: ?estado=activa|cancelada)
router.get('/', requiereAdmin, listarMatriculas);

// El alumno consulta sus matrículas
router.get('/mias', requiereLogin, misMatriculas);

// El alumno se matricula en un curso (body: { id_curso })
router.post('/', requiereAlumno, altaMatricula);

// Cambia el estado de una matrícula (body: { estado: 'cancelada' | 'activa' }).
// Un alumno solo la suya; el admin cualquiera (la comprobación está en el controlador).
router.patch('/:id', requiereLogin, cambiarEstadoMatricula);

export default router;
