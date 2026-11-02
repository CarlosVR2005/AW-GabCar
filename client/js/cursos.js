const cursos_iniciales = [{id: 1, titulo: 'HTML' , descripcion: 'Curso de 8 sesiones de 3h para pasar de 0 a experto estructura de proyectos' ,foto: 'https://picsum.photos/seed/html/600/400'},
    {id: 2, titulo: 'CSS' , descripcion: 'Curso de 5 sesiones de 2h para pasar de 0 a experto en estilado con CSS' ,foto: 'https://picsum.photos/seed/css/600/400'},
    {id: 3, titulo: 'JAVASCRIPT' , descripcion: 'Curso de 8 sesiones de 3h para pasar de 0 a experto en javascript' ,foto: 'https://picsum.photos/seed/js/600/400'},
    {id: 4, titulo: 'NODE.JS' , descripcion: 'Curso de 8 sesiones de 3h para pasar de 0 a experto en node.js' ,foto: 'https://picsum.photos/seed/node/600/400'}
];

const CLAVE_CURSOS = 'aw_cursos';

function cargarCursos() {
    const textoGuardado = localStorage.getItem(CLAVE_CURSOS);   // un texto JSON, o null si no hay nada
    const guardados = JSON.parse(textoGuardado);                // JSON.parse(null) devuelve null
    return guardados ?? [...cursos_iniciales];
}

function guardarCursos() {
    localStorage.setItem(CLAVE_CURSOS, JSON.stringify(cursos));
}

let cursos = cargarCursos();
let busqueda = '';
let editandoId = null;

const formCurso = document.getElementById('form-curso');
const buscador = document.getElementById('buscador')
const listaCursos = document.getElementById('lista-cursos');
const contador = document.getElementById('contador');
const sinResultados = document.getElementById('sin-resultados');
const modalEl = document.getElementById('modal-curso');
const tituloModal = document.getElementById('modal-curso-titulo');
const btnGuardar = formCurso.querySelector('button[type="submit"]');
const modal = new bootstrap.Modal(modalEl);

function crearTarjeta({ id, titulo, descripcion, foto }) {
    const col = document.createElement('div');
    col.className = 'col-md-4 mb-3';

    const card = document.createElement('div');
    card.className = 'card h-100';

    const img = document.createElement('img');
    img.className = 'card-img-top';
    img.src = foto;
    img.alt = titulo;

    const body = document.createElement('div');
    body.className = 'card-body';

    const h5 = document.createElement('h5');
    h5.className = 'card-title';
    h5.textContent = titulo;

    const p = document.createElement('p');
    p.className = 'card-text';
    p.textContent = descripcion;

    body.append(h5, p);

    const footer = document.createElement('div');
    footer.className = 'card-footer d-flex gap-2';

    const btnEditar = document.createElement('button');
    btnEditar.type = 'button';
    btnEditar.className = 'btn btn-sm btn-outline-primary btn-editar';
    btnEditar.textContent = 'Editar';
    btnEditar.dataset.id = id;

    const btnBorrar = document.createElement('button');
    btnBorrar.type = 'button';
    btnBorrar.className = 'btn btn-sm btn-outline-danger btn-borrar';
    btnBorrar.textContent = 'Borrar';
    btnBorrar.dataset.id = id;

    footer.append(btnEditar, btnBorrar);
    card.append(img, body, footer);
    col.append(card);
    return col;
}

function renderCursos() {
    const q = busqueda.trim().toLowerCase();
    const visibles = cursos.filter(c =>
        c.titulo.toLowerCase().includes(q) || c.descripcion.toLowerCase().includes(q)
    );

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

// ===== Validación: cada función comprueba un solo campo =====
function validarTitulo(titulo) {
    if (titulo === '') {
        return 'El título es obligatorio.';
    }
    if (titulo.length < 3) {
        return 'El título debe tener al menos 3 caracteres.';
    }
    const repetido = cursos.find(c => c.titulo.toLowerCase() === titulo.toLowerCase() && c.id !== editandoId);
    if (repetido) {
        return 'Ya existe un curso con ese título.';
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

function validarFoto(foto) {
    if (foto === '') {
        return 'La URL de la foto es obligatoria.';
    }
    if (formCurso.elements.foto.validity.typeMismatch) {
        return 'Introduce una URL válida (por ejemplo, https://...).';
    }
    return '';
}

// Junta los errores de todos los campos en un objeto: { titulo: '...', foto: '...' }
function validarCurso(datos) {
    const errores = {};

    const errorTitulo = validarTitulo(datos.titulo);
    if (errorTitulo !== '') {
        errores.titulo = errorTitulo;
    }

    const errorDescripcion = validarDescripcion(datos.descripcion);
    if (errorDescripcion !== '') {
        errores.descripcion = errorDescripcion;
    }

    const errorFoto = validarFoto(datos.foto);
    if (errorFoto !== '') {
        errores.foto = errorFoto;
    }

    return errores;
}

// ===== Feedback: pinta (o limpia) los errores de Bootstrap =====
function mostrarErrores(errores) {
    const campos = [formCurso.elements.titulo, formCurso.elements.descripcion, formCurso.elements.foto];
    let primerCampoConError = null;

    for (const campo of campos) {
        const mensaje = errores[campo.name];
        const feedback = campo.nextElementSibling;   // el <div class="invalid-feedback"> de justo debajo

        if (mensaje) {
            campo.classList.add('is-invalid');
            campo.setAttribute('aria-invalid', 'true');
            feedback.textContent = mensaje;
            if (primerCampoConError === null) {
                primerCampoConError = campo;
            }
        } else {
            campo.classList.remove('is-invalid');
            campo.removeAttribute('aria-invalid');
            feedback.textContent = '';
        }
    }

    if (primerCampoConError !== null) {
        primerCampoConError.focus();
    }
}


formCurso.addEventListener('submit', (event) => {
    event.preventDefault();

    // 1. Leer y normalizar
    const datos = {
        titulo: formCurso.elements.titulo.value.trim(),
        descripcion: formCurso.elements.descripcion.value.trim(),
        foto: formCurso.elements.foto.value.trim()
    };

    // 2. Validar
    const errores = validarCurso(datos);

    // 3. Feedback (si hay errores, paramos aquí)
    mostrarErrores(errores);
    if (Object.keys(errores).length > 0) {
        return;
    }

    // 4. Procesar: modificar el array y volver a pintar
    if (editandoId === null) {
        const nuevoCurso = {
            id: cursos.reduce((max, c) => Math.max(max, c.id), 0) + 1,
            titulo: datos.titulo,
            descripcion: datos.descripcion,
            foto: datos.foto
        };
        cursos.push(nuevoCurso);
    } else {
        // Recorremos el array y solo cambiamos el curso con ese id
        cursos = cursos.map(c => {
            if (c.id === editandoId) {
                return { ...c, titulo: datos.titulo, descripcion: datos.descripcion, foto: datos.foto };
            }
            return c;
        });
    }

    guardarCursos();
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
    mostrarErrores({});
    editandoId = null;
    tituloModal.textContent = 'Nuevo curso';
    btnGuardar.textContent = 'Enviar';
});

// ===== Borrar: un único listener en el contenedor =====
listaCursos.addEventListener('click', (event) => {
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
    if (!curso) return;
    if (!confirm(`¿Borrar el curso "${curso.titulo}"?`)) return;

    cursos = cursos.filter(c => c.id !== id);
    guardarCursos();
    renderCursos();
}

function abrirEdicion(id) {
    const curso = cursos.find(c => c.id === id);
    if (!curso) {
        return;
    }

    editandoId = id;
    formCurso.elements.titulo.value = curso.titulo;
    formCurso.elements.descripcion.value = curso.descripcion;
    formCurso.elements.foto.value = curso.foto;

    tituloModal.textContent = 'Editar curso';
    btnGuardar.textContent = 'Guardar cambios';
    modal.show();
}

renderCursos();