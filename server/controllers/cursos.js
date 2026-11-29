// ===== Controlador de cursos: recibe la petición, valida, llama al modelo y responde en JSON =====
// Toda la validación se repite aquí aunque el navegador ya la haga: la del cliente se puede saltar
// (desde la consola o con Thunder Client), así que la que de verdad protege los datos es esta.
import {
    obtenerCursos, obtenerCursoPorId, crearCurso, actualizarCurso, borrarCurso,
    contarMatriculasCurso, existeOtroCursoConNombre, obtenerDocente, obtenerAula
} from '../models/cursos.js';

const ESTADOS_CURSO = ['activo', 'inactivo'];

// ===== Ayudas para leer y validar los datos recibidos =====

// Texto sin espacios sobrantes; cualquier cosa que no sea texto cuenta como vacío
function texto(valor) {
    if (typeof valor === 'string') {
        return valor.trim();
    }
    return '';
}

// Entero mayor que 0, o null si no lo es (acepta 5 y '5')
function enteroPositivo(valor) {
    const n = Number(valor);
    if (valor === '' || valor === null || !Number.isInteger(n) || n <= 0) {
        return null;
    }
    return n;
}

// ¿Es una fecha real con formato 'AAAA-MM-DD'? ('2027-02-30' no lo es)
function esFechaValida(fecha) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        return false;
    }
    const d = new Date(`${fecha}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === fecha;
}

// Lee y comprueba los datos de un curso que llegan en req.body.
// Devuelve { curso, errores }: errores es { campo: 'mensaje' } con los mismos nombres que el formulario.
// idCurso es el curso que se edita (0 si es un alta), para no confundirlo consigo mismo al mirar el nombre.
async function validarCurso(body, idCurso) {
    const curso = {
        nombre: texto(body.nombre),
        descripcion: texto(body.descripcion),
        id_docente: enteroPositivo(body.id_docente),
        id_aula: enteroPositivo(body.id_aula),
        fecha_inicio: texto(body.fecha_inicio),
        fecha_fin: texto(body.fecha_fin),
        horario: texto(body.horario),
        plazas: enteroPositivo(body.plazas),
        imagen: texto(body.imagen),
        estado: texto(body.estado)
    };
    const errores = {};

    if (curso.nombre.length < 3 || curso.nombre.length > 100) {
        errores.nombre = 'El nombre debe tener entre 3 y 100 caracteres.';
    } else if (await existeOtroCursoConNombre(curso.nombre, idCurso)) {
        errores.nombre = 'Ya existe un curso con ese nombre.';
    }

    if (curso.descripcion.length < 10 || curso.descripcion.length > 2000) {
        errores.descripcion = 'La descripción debe tener entre 10 y 2000 caracteres.';
    }

    if (curso.id_docente === null) {
        errores.id_docente = 'Elige un docente.';
    } else {
        const docente = await obtenerDocente(curso.id_docente);
        if (!docente) {
            errores.id_docente = 'El docente elegido no existe.';
        } else if (!docente.activo) {
            errores.id_docente = 'El docente elegido está inactivo.';
        }
    }

    let aula;
    if (curso.id_aula === null) {
        errores.id_aula = 'Elige un aula.';
    } else {
        aula = await obtenerAula(curso.id_aula);
        if (!aula) {
            errores.id_aula = 'El aula elegida no existe.';
        } else if (aula.estado !== 'activa') {
            errores.id_aula = 'El aula elegida está inactiva.';
        }
    }

    if (!esFechaValida(curso.fecha_inicio)) {
        errores.fecha_inicio = 'La fecha de inicio no es válida.';
    }
    if (!esFechaValida(curso.fecha_fin)) {
        errores.fecha_fin = 'La fecha de fin no es válida.';
    } else if (!errores.fecha_inicio && curso.fecha_fin < curso.fecha_inicio) {
        errores.fecha_fin = 'La fecha de fin no puede ser anterior a la de inicio.';
    }

    if (curso.horario.length < 3 || curso.horario.length > 100) {
        errores.horario = 'El horario debe tener entre 3 y 100 caracteres.';
    }

    // Al editar, hay que saber cuántas plazas están ya ocupadas (en un alta, ninguna)
    let plazasOcupadas = 0;
    if (idCurso > 0) {
        const actual = await obtenerCursoPorId(idCurso);
        plazasOcupadas = actual.plazas_ocupadas;
    }

    if (curso.plazas === null) {
        errores.plazas = 'Las plazas deben ser un número entero mayor que 0.';
    } else if (curso.plazas < plazasOcupadas) {
        errores.plazas = `Las plazas no pueden ser menos que las matrículas activas del curso (${plazasOcupadas}).`;
    } else if (aula && curso.plazas > aula.capacidad) {
        errores.plazas = `El aula "${aula.nombre}" solo tiene capacidad para ${aula.capacidad} personas.`;
    }

    // La imagen es una ruta de un archivo del proyecto (img/...), nunca una URL externa
    if (!curso.imagen.startsWith('img/') || curso.imagen.includes('..') || curso.imagen.length > 255) {
        errores.imagen = 'La imagen debe ser una ruta del proyecto que empiece por img/.';
    }

    if (!ESTADOS_CURSO.includes(curso.estado)) {
        errores.estado = 'El estado debe ser activo o inactivo.';
    }

    return { curso, errores };
}

// El :id de la URL tiene que ser un entero positivo; si no, no hace falta ni consultar la BD
function leerId(req, res) {
    const id = enteroPositivo(req.params.id);
    if (id === null) {
        res.status(400).json({ error: 'El identificador del curso no es válido.' });
    }
    return id;
}

// El detalle técnico solo se ve en la consola del servidor; al cliente, un mensaje genérico
function errorInterno(res, err, accion) {
    console.error(`Error al ${accion}:`, err.message);
    res.status(500).json({ error: 'Se ha producido un error en el servidor. Inténtalo más tarde.' });
}

// ===== Operaciones =====

// GET /api/cursos
export async function listarCursos(req, res) {
    try {
        const cursos = await obtenerCursos();
        res.json(cursos);
    } catch (err) {
        console.error('Error al obtener los cursos:', err.message);
        res.status(500).json({ error: 'No se han podido cargar los cursos.' });
    }
}

// GET /api/cursos/:id
export async function verCurso(req, res) {
    const id = leerId(req, res);
    if (id === null) {
        return;
    }
    try {
        const curso = await obtenerCursoPorId(id);
        if (!curso) {
            return res.status(404).json({ error: 'El curso no existe.' });
        }
        res.json(curso);
    } catch (err) {
        errorInterno(res, err, 'obtener el curso');
    }
}

// POST /api/cursos  → 201 con el curso creado, o 400 con { error, errores }
export async function altaCurso(req, res) {
    try {
        const { curso, errores } = await validarCurso(req.body, 0);
        if (Object.keys(errores).length > 0) {
            return res.status(400).json({ error: 'Revisa los datos del curso.', errores });
        }
        const id = await crearCurso(curso);
        res.status(201).json(await obtenerCursoPorId(id));
    } catch (err) {
        errorInterno(res, err, 'crear el curso');
    }
}

// PUT /api/cursos/:id  → 200 con el curso actualizado, 404 si no existe o 400 con { error, errores }
export async function modificarCurso(req, res) {
    const id = leerId(req, res);
    if (id === null) {
        return;
    }
    try {
        if (!(await obtenerCursoPorId(id))) {
            return res.status(404).json({ error: 'El curso no existe.' });
        }
        const { curso, errores } = await validarCurso(req.body, id);
        if (Object.keys(errores).length > 0) {
            return res.status(400).json({ error: 'Revisa los datos del curso.', errores });
        }
        await actualizarCurso(id, curso);
        res.json(await obtenerCursoPorId(id));
    } catch (err) {
        errorInterno(res, err, 'modificar el curso');
    }
}

// DELETE /api/cursos/:id  → 200, 404 si no existe o 409 si tiene matrículas
export async function eliminarCurso(req, res) {
    const id = leerId(req, res);
    if (id === null) {
        return;
    }
    try {
        const curso = await obtenerCursoPorId(id);
        if (!curso) {
            return res.status(404).json({ error: 'El curso no existe.' });
        }
        // Integridad: un curso con matrículas (aunque estén canceladas) no se borra; se puede desactivar
        if (await contarMatriculasCurso(id) > 0) {
            return res.status(409).json({
                error: `No se puede borrar "${curso.nombre}" porque tiene matrículas. Puedes ponerlo como inactivo.`
            });
        }
        await borrarCurso(id);
        res.json({ mensaje: `Curso "${curso.nombre}" eliminado.` });
    } catch (err) {
        errorInterno(res, err, 'borrar el curso');
    }
}
