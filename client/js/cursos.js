// El catálogo de cursos se pide al servidor (GET /api/cursos), que lo lee de MariaDB.
// docentes_iniciales, aulas_iniciales, CLAVE_*, ESTADOS vienen de datos.js
// mostrarErroresFormulario, rellenarSelect, leerFormulario, etc. vienen de utils.js
// raiz (la ruta de vuelta a client/, "../" en las páginas de pages/) viene de navbar.js
// sesionLista y esAdmin vienen de sesion.js
// Los nombres de los campos son los mismos que las columnas de la tabla cursos de la BD
const CAMPOS_CURSO = ['nombre', 'descripcion', 'id_docente', 'id_aula', 'fecha_inicio', 'fecha_fin', 'horario', 'plazas', 'imagen', 'estado'];

let cursos = [];   // se rellena con lo que devuelve la API al cargar la página
// PROVISIONAL: los desplegables de docente y aula siguen saliendo de datos.js hasta que existan
// GET /api/docentes y GET /api/aulas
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

// Solo el administrador gestiona (añade, edita y borra); el alumno únicamente consulta.
// Se decide en el arranque (al final del archivo), cuando ya se sabe quién es el usuario.
let puedeEditar = false;

// ===== Desplegables de docente y aula (se rellenan una vez al cargar la página) =====
rellenarSelect(formCurso.elements.id_docente, docentes, 'Elige un docente…', nombreCompleto);
rellenarSelect(formCurso.elements.id_aula, aulas, 'Elige un aula…',
    aula => `${aula.nombre} (${aula.edificio}, capacidad ${aula.capacidad})`);

// ===== Carga desde la API =====
// Pide los cursos al servidor y los pinta. Mientras tanto se muestra "Cargando…";
// si algo falla, se avisa en la página en lugar de dejarla vacía.
async function cargarCursos() {
    contador.textContent = 'Cargando cursos…';
    try {
        const respuesta = await fetch('/api/cursos');
        const datos = await respuesta.json();
        if (!respuesta.ok) {
            // El servidor responde { error: '...' } con un código 4xx o 5xx
            mostrarErrorCarga(datos.error);
            return;
        }
        cursos = datos;
        renderCursos();
    } catch (err) {
        // fetch solo falla así si no hay conexión con el servidor (por ejemplo, si no está arrancado)
        mostrarErrorCarga('No se ha podido conectar con el servidor.');
    }
}

function mostrarErrorCarga(texto) {
    contador.textContent = '';
    listaCursos.replaceChildren();
    sinResultados.className = 'alert alert-danger';
    sinResultados.textContent = texto;
}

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
    // docente y aula ya vienen con su nombre desde la API (la consulta hace JOIN con sus tablas)
    const { id_curso, nombre, descripcion, fecha_inicio, fecha_fin, horario, plazas, plazas_ocupadas,
        imagen, estado, docente, aula } = curso;

    const col = document.createElement('div');
    col.className = 'col-md-4 mb-3';

    const card = document.createElement('div');
    card.className = 'card h-100';

    // imagen guarda una ruta relativa a client/ (img/cursos/...); desde pages/ hay que anteponer "../"
    if (imagen) {
        const img = document.createElement('img');
        img.className = 'card-img-top';
        img.src = raiz + imagen;
        img.alt = nombre;
        card.append(img);
    }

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
    p.textContent = descripcion ?? '';

    body.append(
        cabecera,
        p,
        crearLinea('Docente', docente),
        crearLinea('Aula', aula),
        crearLinea('Fechas', `${formatearFecha(fecha_inicio)} - ${formatearFecha(fecha_fin)}`),
        crearLinea('Horario', horario ?? 'Sin definir'),
        crearLinea('Plazas', `${plazas - plazas_ocupadas} libres de ${plazas}`)
    );

    card.append(body);
    if (puedeEditar) {
        card.append(crearPieGestion(id_curso));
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
    sinResultados.className = 'alert alert-info';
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
    const repetido = cursos.find(c => c.nombre.toLowerCase() === nombre.toLowerCase() && c.id_curso !== editandoId);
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
function validarDocente(idDocente) {
    if (idDocente === '') {
        return 'Elige un docente.';
    }
    if (!buscarPorId(docentes, Number(idDocente))) {
        return 'El docente elegido ya no existe.';
    }
    return '';
}

function validarAula(idAula) {
    if (idAula === '') {
        return 'Elige un aula.';
    }
    if (!buscarPorId(aulas, Number(idAula))) {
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
function validarPlazas(texto, idAula) {
    if (texto === '') {
        return 'El número de plazas es obligatorio.';
    }
    const n = Number(texto);
    if (!Number.isInteger(n) || n <= 0) {
        return 'Las plazas deben ser un número entero mayor que 0.';
    }
    const aula = buscarPorId(aulas, Number(idAula));
    if (aula && n > aula.capacidad) {
        return `El aula "${aula.nombre}" solo tiene capacidad para ${aula.capacidad} personas.`;
    }
    return '';
}

// La imagen es una ruta dentro del proyecto (img/cursos/...), no una URL externa
function validarImagen(imagen) {
    if (imagen === '') {
        return 'La imagen es obligatoria.';
    }
    if (!imagen.startsWith('img/')) {
        return 'La imagen debe ser una ruta del proyecto que empiece por img/ (por ejemplo, img/cursos/...).';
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
// Las claves coinciden con el atributo name de cada campo del formulario
function validarCurso(datos) {
    return juntarErrores({
        nombre: validarNombre(datos.nombre),
        descripcion: validarDescripcion(datos.descripcion),
        id_docente: validarDocente(datos.id_docente),
        id_aula: validarAula(datos.id_aula),
        fecha_inicio: validarFechaInicio(datos.fecha_inicio),
        fecha_fin: validarFechaFin(datos.fecha_inicio, datos.fecha_fin),
        horario: validarHorario(datos.horario),
        plazas: validarPlazas(datos.plazas, datos.id_aula),
        imagen: validarImagen(datos.imagen),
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
    const docente = buscarPorId(docentes, Number(datos.id_docente));
    const aula = buscarPorId(aulas, Number(datos.id_aula));
    const cursoGuardado = {
        nombre: datos.nombre,
        descripcion: datos.descripcion,
        id_docente: Number(datos.id_docente),
        id_aula: Number(datos.id_aula),
        fecha_inicio: datos.fecha_inicio,
        fecha_fin: datos.fecha_fin,
        horario: datos.horario,
        plazas: Number(datos.plazas),
        imagen: datos.imagen,
        estado: datos.estado,
        docente: nombreCompleto(docente),
        aula: aula.nombre
    };

    // PROVISIONAL: hasta tener POST /api/cursos y PUT /api/cursos/:id, el cambio solo se hace
    // en la lista de esta página y se pierde al recargar
    if (editandoId === null) {
        const nuevoIdCurso = Math.max(0, ...cursos.map(c => c.id_curso)) + 1;
        cursos.push({ id_curso: nuevoIdCurso, plazas_ocupadas: 0, ...cursoGuardado });
    } else {
        // Recorremos el array y solo cambiamos el curso con ese id
        cursos = cursos.map(c => {
            if (c.id_curso === editandoId) {
                return { ...c, ...cursoGuardado };
            }
            return c;
        });
    }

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
    const curso = cursos.find(c => c.id_curso === id);
    if (!curso) {
        return;
    }
    if (!confirm(`¿Borrar el curso "${curso.nombre}"?`)) {
        return;
    }

    // PROVISIONAL: hasta tener DELETE /api/cursos/:id, solo se quita de la lista de esta página
    cursos = cursos.filter(c => c.id_curso !== id);
    renderCursos();
}

function abrirEdicion(id) {
    const curso = cursos.find(c => c.id_curso === id);
    if (!curso) {
        return;
    }

    editandoId = id;
    rellenarFormulario(formCurso, CAMPOS_CURSO, curso);

    tituloModal.textContent = 'Editar curso';
    btnGuardar.textContent = 'Guardar cambios';
    modal.show();
}

// ===== Arranque =====
// Primero se espera a saber quién es el usuario (sesion.js lo pregunta al servidor):
// solo el admin ve el botón "Añadir curso" y los botones de editar y borrar de las tarjetas.
sesionLista.then(() => {
    puedeEditar = esAdmin();
    document.getElementById('btn-nuevo').classList.toggle('d-none', !puedeEditar);
    cargarCursos();
});
