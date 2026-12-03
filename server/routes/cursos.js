// ===== Rutas de cursos: qué URL y qué método atiende cada función del controlador =====
// En app.js este router se monta en /api/cursos, así que '/' aquí es /api/cursos.
// Consultar (GET) exige sesión; crear, modificar y dar de baja (POST, PUT, DELETE) solo el administrador.
import express from 'express';
import { listarCursos, verCurso, altaCurso, modificarCurso, eliminarCurso } from '../controllers/cursos.js';
import { requiereLogin, requiereAdmin } from '../middlewares/auth.js';

const router = express.Router();

router.get('/', requiereLogin, listarCursos);
router.get('/:id', requiereLogin, verCurso);
router.post('/', requiereAdmin, altaCurso);
router.put('/:id', requiereAdmin, modificarCurso);
router.delete('/:id', requiereAdmin, eliminarCurso);

export default router;
