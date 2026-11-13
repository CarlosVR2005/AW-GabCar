// cursos_iniciales, docentes_iniciales, aulas_iniciales, CLAVE_*, ESTADOS vienen de datos.js
// cargarLista, guardarLista, nuevoId, mostrarErroresFormulario, etc. vienen de utils.js
const CAMPOS_CURSO = ['nombre', 'descripcion', 'docenteId', 'aulaId', 'fechaInicio', 'fechaFin', 'horario', 'plazas', 'foto', 'estado'];

let cursos = cargarLista(CLAVE_CURSOS, cursos_iniciales);
// Docentes y aulas solo se leen: aquí se usan para rellenar los desplegables y mostrar sus nombres
const docentes = cargarLista(CLAVE_DOCENTES, docentes_iniciales);
const aulas = cargarLista(CLAVE_AULAS, aulas_iniciales);
let busqueda = '';
let editandoId = null;

const formCurso = document.getElementById('form-curso');
const buscador = document.getElementById('buscador');
const listaCursos = document.getElementById('lista-cursos');
const contador = document.getElementById('contador');
const sinResultados = document.getElementById('sin-resultados');
const modalEl = document.getElementById('modal-curso');
const tituloModal = document.getElementById('modal-curso-titulo');
const btnGuardar = formCurso.querySelector('button[type="submit"]');
const modal = new bootstrap.Modal(modalEl);

// Solo el administrador gestiona (añade, edita y borra); el alumno únicamente consulta
const puedeEditar = esAdmin();
document.getElementById('btn-nuevo').classList.toggle('d-none', !puedeEditar);

// ===== Desplegables de docente y aula (se rellenan una vez al cargar la página) =====
rellenarSelect(formCurso.elements.docenteId, docentes, 'Elige un docente…', nombreCompleto);
rellenarSelect(formCurso.elements.aulaId, aulas, 'Elige un aula…',
    aula => `${aula.nombre} (${aula.edificio}, capacidad ${aula.capacidad})`);

// ===== Render =====
// Una línea de la tarjeta: "Docente: Ana Pérez García" (la etiqueta en negrita)
function crearLinea(etiqueta, valor) {
    const p = document.createElement('p');
    p.className = 'card-text mb-1 small';

    const strong = document.createElement('strong');
    strong.textContent = `${etiqueta}: `;

    p.append(strong, valor);
    return p;
}

function crearTarjeta(curso) {
    const { id, nombre, descripcion, fechaInicio, fechaFin, horario, plazas, foto, estado } = curso;

    // Un curso guarda solo el id del docente y del aula: aquí se busca el objeto completo
    const docente = buscarPorId(docentes, curso.docenteId);
    const aula = buscarPorId(aulas, curso.aulaId);

    const col = document.createElement('div');
    col.className = 'col-md-4 mb-3';

    const card = document.createElement('div');
    card.className = 'card h-100';

    const img = document.createElement('img');
    img.className = 'card-img-top';
    img.src = foto;
    img.alt = nombre;

    const body = document.createElement('div');
    body.className = 'card-body';

    const cabecera = document.createElement('div');
    cabecera.className = 'd-flex justify-content-between align-items-start gap-2 mb-2';

    const h5 = document.createElement('h5');
    h5.className = 'card-title mb-0';
    h5.textContent = nombre;

    const badge = document.createElement('span');
    if (estado === 'activo') {
        badge.className = 'badge text-bg-success';
    } else {
        badge.className = 'badge text-bg-secondary';
    }
    badge.textContent = estado;

    cabecera.append(h5, badge);

    const p = document.createElement('p');
    p.className = 'card-text';
    p.textContent = descripcion;

    body.append(
        cabecera,
        p,
        crearLinea('Docente', docente ? nombreCompleto(docente) : 'Sin asignar'),
        crearLinea('Aula', aula ? aula.nombre : 'Sin asignar'),
        crearLinea('Fechas', `${formatearFecha(fechaInicio)} - ${formatearFecha(fechaFin)}`),
        crearLinea('Horario', horario),
        crearLinea('Plazas', String(plazas))
    );

    card.append(img, body);
    if (puedeEditar) {
        card.append(crearPieGestion(id));
    }
    col.append(card);
    return col;
}

function renderCursos() {
    const q = busqueda.trim().toLowerCase();
    // Solo se busca por el título: el nombre del curso tiene que empezar por lo escrito
    const visibles = cursos.filter(c => c.nombre.toLowerCase().startsWith(q));

    const fragmento = document.createDocumentFragment();
    visibles.forEach(curso => fragmento.append(crearTarjeta(curso)));
    listaCursos.replaceChildren(fragmento);

    // Contador de cursos
    let textoContador = `${cursos.length} cursos`;
    if (cursos.length === 1) {
        textoContador = '1 curso';
    }
    if (q !== '') {
        textoContador = `${visibles.length} de ${cursos.length} cursos`;
    }
    contador.textContent = textoContador;

    // Mensaje cuando no hay nada que mostrar
    if (visibles.length === 0) {
        if (q !== '') {
            sinResultados.textContent = `Ningún curso coincide con "${busqueda.trim()}".`;
        } else {
            sinResultados.textContent = 'Todavía no hay cursos.';
        }
        sinResultados.classList.remove('d-none');
    } else {
        sinResultados.classList.add('d-none');
    }
}

// ===== Validación: cada función comprueba un solo campo y devuelve el error, o '' =====
function validarNombre(nombre) {
    if (nombre === '') {
        return 'El nombre es obligatorio.';
    }
    if (nombre.length < 3) {
        return 'El nombre debe tener al menos 3 caracteres.';
    }
    const repetido = cursos.find(c => c.nombre.toLowerCase() === nombre.toLowerCase() && c.id !== editandoId);
    if (repetido) {
        return 'Ya existe un curso con ese nombre.';
    }
    return '';
}

function validarDescripcion(descripcion) {
    if (descripcion === '') {
        return 'La descripción es obligatoria.';
    }
    if (descripcion.length < 10) {
        return 'La descripción debe tener al menos 10 caracteres.';
    }
    return '';
}

// El valor de un <select> llega como texto: '' si no se ha elegido nada, o el id ('2')
function validarDocente(docenteId) {
    if (docenteId === '') {
        return 'Elige un docente.';
    }
    if (!buscarPorId(docentes, Number(docenteId))) {
        return 'El docente elegido ya no existe.';
    }
    return '';
}

function validarAula(aulaId) {
    if (aulaId === '') {
        return 'Elige un aula.';
    }
    if (!buscarPorId(aulas, Number(aulaId))) {
        return 'El aula elegida ya no existe.';
    }
    return '';
}

function validarFechaInicio(fechaInicio) {
    if (fechaInicio === '') {
        return 'La fecha de inicio es obligatoria.';
    }
    return '';
}

// Las fechas llegan como '2027-01-11': en ese formato se pueden comparar directamente como texto
function validarFechaFin(fechaInicio, fechaFin) {
    if (fechaFin === '') {
        return 'La fecha de fin es obligatoria.';
    }
    if (fechaInicio !== '' && fechaFin < fechaInicio) {
        return 'La fecha de fin no puede ser anterior a la de inicio.';
    }
    return '';
}

function validarHorario(horario) {
    if (horario === '') {
        return 'El horario es obligatorio.';
    }
    if (horario.length < 3) {
        return 'El horario debe tener al menos 3 caracteres.';
    }
    return '';
}

// Las plazas no pueden superar la capacidad del aula elegida
function validarPlazas(texto, aulaId) {
    if (texto === '') {
        return 'El número de plazas es obligatorio.';
    }
    const n = Number(texto);
    if (!Number.isInteger(n) || n <= 0) {
        return 'Las plazas deben ser un número entero mayor que 0.';
    }
    const aula = buscarPorId(aulas, Number(aulaId));
    if (aula && n > aula.capacidad) {
        return `El aula "${aula.nombre}" solo tiene capacidad para ${aula.capacidad} personas.`;
    }
    return '';
}

function validarFoto(foto) {
    if (foto === '') {
        return 'La URL de la foto es obligatoria.';
    }
    if (formCurso.elements.foto.validity.typeMismatch) {
        return 'Introduce una URL válida (por ejemplo, https://...).';
    }
    return '';
}

function validarEstado(estado) {
    if (!ESTADOS.includes(estado)) {
        return 'Elige un estado válido.';
    }
    return '';
}

// Junta los errores de todos los campos en un objeto: { nombre: '...', plazas: '...' }
function validarCurso(datos) {
    return juntarErrores({
        nombre: validarNombre(datos.nombre),
        descripcion: validarDescripcion(datos.descripcion),
        docenteId: validarDocente(datos.docenteId),
        aulaId: validarAula(datos.aulaId),
        fechaInicio: validarFechaInicio(datos.fechaInicio),
        fechaFin: validarFechaFin(datos.fechaInicio, datos.fechaFin),
        horario: validarHorario(datos.horario),
        plazas: validarPlazas(datos.plazas, datos.aulaId),
        foto: validarFoto(datos.foto),
        estado: validarEstado(datos.estado)
    });
}

formCurso.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!puedeEditar) {
        return;
    }

    // 1. Leer y normalizar
    const datos = leerFormulario(formCurso, CAMPOS_CURSO);

    // 2. Validar
    const errores = validarCurso(datos);

    // 3. Feedback (si hay errores, paramos aquí)
    mostrarErroresFormulario(formCurso, errores);
    if (Object.keys(errores).length > 0) {
        return;
    }

    // 4. Procesar: los ids y las plazas se guardan como número, no como texto
    const cursoGuardado = {
        nombre: datos.nombre,
        descripcion: datos.descripcion,
        docenteId: Number(datos.docenteId),
        aulaId: Number(datos.aulaId),
        fechaInicio: datos.fechaInicio,
        fechaFin: datos.fechaFin,
        horario: datos.horario,
        plazas: Number(datos.plazas),
        foto: datos.foto,
        estado: datos.estado
    };

    if (editandoId === null) {
        cursos.push({ id: nuevoId(cursos), ...cursoGuardado });
    } else {
        // Recorremos el array y solo cambiamos el curso con ese id
        cursos = cursos.map(c => {
            if (c.id === editandoId) {
                return { ...c, ...cursoGuardado };
            }
            return c;
        });
    }

    guardarLista(CLAVE_CURSOS, cursos);
    renderCursos();
    modal.hide();
});

// Al escribir en un campo, se le quita el aviso rojo (el evento input sube hasta el formulario)
formCurso.addEventListener('input', (event) => {
    event.target.classList.remove('is-invalid');
    event.target.removeAttribute('aria-invalid');
});

// Al cerrar el modal (Enviar, Cancelar o la X), se deja limpio para la próxima vez
modalEl.addEventListener('hidden.bs.modal', () => {
    formCurso.reset();
    mostrarErroresFormulario(formCurso, {});
    editandoId = null;
    tituloModal.textContent = 'Nuevo curso';
    btnGuardar.textContent = 'Enviar';
});

// ===== Borrar y editar: un único listener en el contenedor =====
listaCursos.addEventListener('click', (event) => {
    if (!puedeEditar) {
        return;
    }
    const btnBorrar = event.target.closest('.btn-borrar');
    if (btnBorrar) {
        borrarCurso(Number(btnBorrar.dataset.id));
        return;
    }

    const btnEditar = event.target.closest('.btn-editar');
    if (btnEditar) {
        abrirEdicion(Number(btnEditar.dataset.id));
    }
});

buscador.addEventListener('input', (event) => {
    busqueda = event.target.value;
    renderCursos();
});

function borrarCurso(id) {
    const curso = cursos.find(c => c.id === id);
    if (!curso) {
        return;
    }
    if (!confirm(`¿Borrar el curso "${curso.nombre}"?`)) {
        return;
    }

    cursos = cursos.filter(c => c.id !== id);
    guardarLista(CLAVE_CURSOS, cursos);
    renderCursos();
}

function abrirEdicion(id) {
    const curso = cursos.find(c => c.id === id);
    if (!curso) {
        return;
    }

    editandoId = id;
    rellenarFormulario(formCurso, CAMPOS_CURSO, curso);

    tituloModal.textContent = 'Editar curso';
    btnGuardar.textContent = 'Guardar cambios';
    modal.show();
}

renderCursos();
