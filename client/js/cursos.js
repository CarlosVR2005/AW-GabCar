// El catálogo de cursos, los docentes y las aulas se piden al servidor (GET /api/...), que los lee de MariaDB.
// El admin crea, edita y da de baja con POST, PUT y DELETE sobre /api/cursos (la baja es lógica: estado 'inactivo').
// mostrarErroresFormulario, mostrarMensaje, rellenarSelect, leerFormulario, etc. vienen de utils.js
// raiz (la ruta de vuelta a client/, "../" en las páginas de pages/) viene de navbar.js
// sesionLista y esAdmin vienen de sesion.js
// Los nombres de los campos son los mismos que las columnas de la tabla cursos de la BD
const CAMPOS_CURSO = ['nombre', 'descripcion', 'id_docente', 'id_aula', 'fecha_inicio', 'fecha_fin', 'horario', 'plazas', 'imagen', 'estado'];
const ESTADOS = ['activo', 'inactivo'];
const NUMERO_IMAGENES = 8;   // img/cursos/curso01.png ... curso08.png

let cursos = [];     // se rellena con lo que devuelve la API al cargar la página
let docentes = [];   // idem, desde GET /api/docentes (solo los pide el admin, para los desplegables)
let aulas = [];      // idem, desde GET /api/aulas
let busqueda = '';
let editandoId = null;

const formCurso = document.getElementById('form-curso');
const buscador = document.getElementById('buscador');
const listaCursos = document.getElementById('lista-cursos');
const contador = document.getElementById('contador');
const sinResultados = document.getElementById('sin-resultados');
const aviso = document.getElementById('aviso');
const avisoModal = document.getElementById('aviso-modal');
const modalEl = document.getElementById('modal-curso');
const tituloModal = document.getElementById('modal-curso-titulo');
const btnGuardar = formCurso.querySelector('button[type="submit"]');
const modal = new bootstrap.Modal(modalEl);

// Solo el administrador gestiona (añade, edita y da de baja); el alumno únicamente consulta.
// Se decide en el arranque (al final del archivo), cuando ya se sabe quién es el usuario.
let puedeEditar = false;

// ===== Desplegable de imagen: las imágenes de los cursos están en client/img/cursos/ =====
function rellenarImagenes() {
    const opciones = [new Option('Elige una imagen…', '')];
    for (let i = 1; i <= NUMERO_IMAGENES; i++) {
        const numero = String(i).padStart(2, '0');
        opciones.push(new Option(`Imagen ${i}`, `img/cursos/curso${numero}.png`));
    }
    formCurso.elements.imagen.replaceChildren(...opciones);
}
rellenarImagenes();

// ===== Avisos de la página =====
// Se muestran con mostrarMensaje (utils.js): "aviso" va encima de la lista y "avisoModal" dentro del modal
function ocultarAviso() {
    aviso.classList.add('d-none');
}

function ocultarAvisoModal() {
    avisoModal.classList.add('d-none');
}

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

// Docentes y aulas para los desplegables del formulario (solo los necesita el admin)
async function cargarDocentesYAulas() {
    try {
        const [respuestaDocentes, respuestaAulas] = await Promise.all([
            fetch('/api/docentes'),
            fetch('/api/aulas')
        ]);
        if (!respuestaDocentes.ok || !respuestaAulas.ok) {
            mostrarMensaje(aviso, 'danger', 'No se han podido cargar los docentes y las aulas del formulario.');
            return;
        }
        // En el formulario solo se ofrecen docentes y aulas activos (el servidor también lo comprueba)
        const todosDocentes = await respuestaDocentes.json();
        const todasAulas = await respuestaAulas.json();
        docentes = todosDocentes.filter(docente => docente.activo);
        aulas = todasAulas.filter(aula => aula.estado === 'activa');
        rellenarSelect(formCurso.elements.id_docente, docentes, 'Elige un docente…',
            docente => docente.nombre, 'id_docente');
        rellenarSelect(formCurso.elements.id_aula, aulas, 'Elige un aula…',
            aula => `${aula.nombre} (${aula.edificio}, capacidad ${aula.capacidad})`, 'id_aula');
    } catch (err) {
        mostrarMensaje(aviso, 'danger', 'No se ha podido conectar con el servidor.');
    }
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

// Pie de la tarjeta: "Ver detalle" para todos; Editar y Dar de baja solo para el admin
// ("Dar de baja" no aparece si el curso ya está inactivo)
function crearPie(id_curso, estado) {
    const footer = document.createElement('div');
    footer.className = 'card-footer d-flex gap-2';

    const enlace = document.createElement('a');
    enlace.className = 'btn btn-sm btn-primary';
    enlace.href = `detalle-curso.html?id=${id_curso}`;
    enlace.textContent = 'Ver detalle';
    footer.append(enlace);

    if (puedeEditar) {
        const btnEditar = document.createElement('button');
        btnEditar.type = 'button';
        btnEditar.className = 'btn btn-sm btn-outline-primary btn-editar';
        btnEditar.textContent = 'Editar';
        btnEditar.dataset.id = id_curso;

        footer.append(btnEditar);

        if (estado === 'activo') {
            const btnBaja = document.createElement('button');
            btnBaja.type = 'button';
            btnBaja.className = 'btn btn-sm btn-outline-danger btn-baja';
            btnBaja.textContent = 'Dar de baja';
            btnBaja.dataset.id = id_curso;
            footer.append(btnBaja);
        }
    }
    return footer;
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

    card.append(body, crearPie(id_curso, estado));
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
// Es la validación rápida del navegador; el servidor vuelve a validar todo (la del navegador se puede saltar)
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
    if (!docentes.find(d => d.id_docente === Number(idDocente))) {
        return 'El docente elegido ya no existe.';
    }
    return '';
}

function validarAula(idAula) {
    if (idAula === '') {
        return 'Elige un aula.';
    }
    if (!aulas.find(a => a.id_aula === Number(idAula))) {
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
    const aula = aulas.find(a => a.id_aula === Number(idAula));
    if (aula && n > aula.capacidad) {
        return `El aula "${aula.nombre}" solo tiene capacidad para ${aula.capacidad} personas.`;
    }
    return '';
}

// La imagen se elige de un desplegable con las imágenes del proyecto
function validarImagen(imagen) {
    if (imagen === '') {
        return 'Elige una imagen.';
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

// ===== Guardar (alta o edición) =====
formCurso.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!puedeEditar) {
        return;
    }
    ocultarAvisoModal();

    // 1. Leer y normalizar
    const datos = leerFormulario(formCurso, CAMPOS_CURSO);

    // 2. Validar
    const errores = validarCurso(datos);

    // 3. Feedback (si hay errores, paramos aquí)
    mostrarErroresFormulario(formCurso, errores);
    if (Object.keys(errores).length > 0) {
        return;
    }

    // 4. Enviar al servidor: los ids y las plazas viajan como número, no como texto.
    // Alta: POST /api/cursos. Edición: PUT /api/cursos/:id (se envía el curso entero).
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
        estado: datos.estado
    };

    let url = '/api/cursos';
    let metodo = 'POST';
    if (editandoId !== null) {
        url = `/api/cursos/${editandoId}`;
        metodo = 'PUT';
    }

    btnGuardar.disabled = true;   // evita enviar dos veces con un doble clic
    try {
        const respuesta = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cursoGuardado)
        });
        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            // 400: el servidor devuelve { error, errores: { campo: mensaje } } y se pintan junto a cada campo.
            // El resto de errores (401, 403, 404, 500) solo traen { error }.
            if (resultado.errores) {
                mostrarErroresFormulario(formCurso, resultado.errores);
            } else {
                mostrarMensaje(avisoModal, 'danger', resultado.error);
            }
            return;
        }

        // El servidor devuelve el curso ya guardado (con docente, aula y plazas_ocupadas)
        if (metodo === 'POST') {
            cursos.push(resultado);
            mostrarMensaje(aviso, 'success', `Curso "${resultado.nombre}" creado.`);
        } else {
            cursos = cursos.map(c => {
                if (c.id_curso === editandoId) {
                    return resultado;
                }
                return c;
            });
            mostrarMensaje(aviso, 'success', `Curso "${resultado.nombre}" actualizado.`);
        }
        renderCursos();
        modal.hide();
    } catch (err) {
        mostrarMensaje(avisoModal, 'danger', 'No se ha podido conectar con el servidor.');
    } finally {
        btnGuardar.disabled = false;
    }
});

quitarErrorAlEscribir(formCurso);

// Al cerrar el modal (Enviar, Cancelar o la X), se deja limpio para la próxima vez
modalEl.addEventListener('hidden.bs.modal', () => {
    formCurso.reset();
    mostrarErroresFormulario(formCurso, {});
    ocultarAvisoModal();
    editandoId = null;
    tituloModal.textContent = 'Nuevo curso';
    btnGuardar.textContent = 'Enviar';
});

// Al abrir el modal para un curso nuevo se quita el aviso anterior de la página
modalEl.addEventListener('show.bs.modal', ocultarAviso);

// ===== Dar de baja y editar: un único listener en el contenedor =====
listaCursos.addEventListener('click', (event) => {
    if (!puedeEditar) {
        return;
    }
    const btnBaja = event.target.closest('.btn-baja');
    if (btnBaja) {
        darDeBajaCurso(Number(btnBaja.dataset.id));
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

// DELETE /api/cursos/:id. Baja lógica: el servidor no borra el curso, lo pone 'inactivo'.
// El curso sigue en el catálogo (con la etiqueta "inactivo") y se puede volver a activar desde Editar.
async function darDeBajaCurso(id) {
    const curso = cursos.find(c => c.id_curso === id);
    if (!curso) {
        return;
    }
    if (!confirm(`¿Dar de baja el curso "${curso.nombre}"? Dejará de admitir matrículas nuevas. Podrás volver a activarlo desde Editar.`)) {
        return;
    }

    try {
        const respuesta = await fetch(`/api/cursos/${id}`, { method: 'DELETE' });
        const resultado = await respuesta.json();
        if (!respuesta.ok) {
            mostrarMensaje(aviso, 'danger', resultado.error);
            return;
        }
        curso.estado = 'inactivo';   // el curso no desaparece: se vuelve a pintar con la etiqueta "inactivo"
        renderCursos();
        mostrarMensaje(aviso, 'success', resultado.mensaje);
    } catch (err) {
        mostrarMensaje(aviso, 'danger', 'No se ha podido conectar con el servidor.');
    }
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
// solo el admin ve el botón "Añadir curso" y los botones de editar y dar de baja de las tarjetas.
sesionLista.then(() => {
    puedeEditar = esAdmin();
    document.getElementById('btn-nuevo').classList.toggle('d-none', !puedeEditar);
    if (puedeEditar) {
        cargarDocentesYAulas();
    }
    cargarCursos();
});
