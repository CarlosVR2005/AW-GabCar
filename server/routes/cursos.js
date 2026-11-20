// ===== Rutas de cursos: qué URL y qué método atiende cada función del controlador =====
// En app.js este router se monta en /api/cursos, así que '/' aquí es /api/cursos.
// PENDIENTE: cuando haya sesiones, POST, PUT y DELETE solo los podrá hacer el administrador.
import express from 'express';
import { listarCursos, verCurso, altaCurso, modificarCurso, eliminarCurso } from '../controllers/cursos.js';

const router = express.Router();

router.get('/', listarCursos);
router.get('/:id', verCurso);
router.post('/', altaCurso);
router.put('/:id', modificarCurso);
router.delete('/:id', eliminarCurso);

export default router;
