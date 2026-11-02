const docentes_iniciales = [
    { id: 1, nombre: 'Ana Pérez', especialidad: 'HTML y CSS', email: 'ana.perez@centro.es' },
    { id: 2, nombre: 'Luis Gómez', especialidad: 'JavaScript', email: 'luis.gomez@centro.es' },
    { id: 3, nombre: 'Marta Ruiz', especialidad: 'Node.js y bases de datos', email: 'marta.ruiz@centro.es' }
];

const CLAVE_DOCENTES = 'aw_docentes';

let docentes = cargarLista(CLAVE_DOCENTES, docentes_iniciales);
let busqueda = '';
let editandoId = null;

const formDocente = document.getElementById('form-docente');
const buscador = document.getElementById('buscador');
const listaDocentes = document.getElementById('lista-docentes');
const contador = document.getElementById('contador');
const sinResultados = document.getElementById('sin-resultados');
const modalEl = document.getElementById('modal-docente');
const tituloModal = document.getElementById('modal-docente-titulo');
const btnGuardar = formDocente.querySelector('button[type="submit"]');
const modal = new bootstrap.Modal(modalEl);

// ===== Render =====
function crearTarjeta({ id, nombre, especialidad, email }) {
    const col = document.createElement('div');
    col.className = 'col-md-4 mb-3';

    const card = document.createElement('div');
    card.className = 'card h-100';

    const body = document.createElement('div');
    body.className = 'card-body';

    const h5 = document.createElement('h5');
    h5.className = 'card-title';
    h5.textContent = nombre;

    const pEspecialidad = document.createElement('p');
    pEspecialidad.className = 'card-text mb-1';
    pEspecialidad.textContent = `Especialidad: ${especialidad}`;

    const pEmail = document.createElement('p');
    pEmail.className = 'card-text text-muted';
    pEmail.textContent = email;

    body.append(h5, pEspecialidad, pEmail);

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
    card.append(body, footer);
    col.append(card);
    return col;
}

function renderDocentes() {
    const q = busqueda.trim().toLowerCase();
    const visibles = docentes.filter(d =>
        d.nombre.toLowerCase().includes(q) ||
        d.especialidad.toLowerCase().includes(q) ||
        d.email.toLowerCase().includes(q)
    );

    const fragmento = document.createDocumentFragment();
    visibles.forEach(docente => fragmento.append(crearTarjeta(docente)));
    listaDocentes.replaceChildren(fragmento);

    // Contador
    let textoContador = `${docentes.length} docentes`;
    if (docentes.length === 1) {
        textoContador = '1 docente';
    }
    if (q !== '') {
        textoContador = `${visibles.length} de ${docentes.length} docentes`;
    }
    contador.textContent = textoContador;

    // Mensaje cuando no hay nada que mostrar
    if (visibles.length === 0) {
        if (q !== '') {
            sinResultados.textContent = `Ningún docente coincide con "${busqueda.trim()}".`;
        } else {
            sinResultados.textContent = 'Todavía no hay docentes.';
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
    const repetido = docentes.find(d => d.nombre.toLowerCase() === nombre.toLowerCase() && d.id !== editandoId);
    if (repetido) {
        return 'Ya existe un docente con ese nombre.';
    }
    return '';
}

function validarEspecialidad(especialidad) {
    if (especialidad === '') {
        return 'La especialidad es obligatoria.';
    }
    return '';
}

function validarEmail(email) {
    if (email === '') {
        return 'El email es obligatorio.';
    }
    if (formDocente.elements.email.validity.typeMismatch) {
        return 'Introduce un email válido (por ejemplo, nombre@centro.es).';
    }
    const repetido = docentes.find(d => d.email.toLowerCase() === email.toLowerCase() && d.id !== editandoId);
    if (repetido) {
        return 'Ya hay un docente con ese email.';
    }
    return '';
}

function validarDocente(datos) {
    const errores = {};

    const errorNombre = validarNombre(datos.nombre);
    if (errorNombre !== '') {
        errores.nombre = errorNombre;
    }

    const errorEspecialidad = validarEspecialidad(datos.especialidad);
    if (errorEspecialidad !== '') {
        errores.especialidad = errorEspecialidad;
    }

    const errorEmail = validarEmail(datos.email);
    if (errorEmail !== '') {
        errores.email = errorEmail;
    }

    return errores;
}

// ===== Añadir y editar =====
formDocente.addEventListener('submit', (event) => {
    event.preventDefault();

    // 1. Leer y normalizar
    const datos = {
        nombre: formDocente.elements.nombre.value.trim(),
        especialidad: formDocente.elements.especialidad.value.trim(),
        email: formDocente.elements.email.value.trim()
    };

    // 2. Validar y 3. Feedback
    const errores = validarDocente(datos);
    mostrarErroresFormulario(formDocente, errores);
    if (Object.keys(errores).length > 0) {
        return;
    }

    // 4. Procesar
    if (editandoId === null) {
        const nuevoDocente = {
            id: nuevoId(docentes),
            nombre: datos.nombre,
            especialidad: datos.especialidad,
            email: datos.email
        };
        docentes.push(nuevoDocente);
    } else {
        docentes = docentes.map(d => {
            if (d.id === editandoId) {
                return { ...d, nombre: datos.nombre, especialidad: datos.especialidad, email: datos.email };
            }
            return d;
        });
    }

    guardarLista(CLAVE_DOCENTES, docentes);
    renderDocentes();
    modal.hide();
});

// Al escribir en un campo, se le quita el aviso rojo
formDocente.addEventListener('input', (event) => {
    event.target.classList.remove('is-invalid');
    event.target.removeAttribute('aria-invalid');
});

// Al cerrar el modal se deja limpio y vuelve al modo añadir
modalEl.addEventListener('hidden.bs.modal', () => {
    formDocente.reset();
    mostrarErroresFormulario(formDocente, {});
    editandoId = null;
    tituloModal.textContent = 'Nuevo docente';
    btnGuardar.textContent = 'Enviar';
});

// ===== Borrar y editar: un único listener en el contenedor =====
listaDocentes.addEventListener('click', (event) => {
    const btnBorrar = event.target.closest('.btn-borrar');
    if (btnBorrar) {
        borrarDocente(Number(btnBorrar.dataset.id));
        return;
    }

    const btnEditar = event.target.closest('.btn-editar');
    if (btnEditar) {
        abrirEdicion(Number(btnEditar.dataset.id));
    }
});

// ===== Buscar =====
buscador.addEventListener('input', (event) => {
    busqueda = event.target.value;
    renderDocentes();
});

function borrarDocente(id) {
    const docente = docentes.find(d => d.id === id);
    if (!docente) {
        return;
    }
    if (!confirm(`¿Borrar al docente "${docente.nombre}"?`)) {
        return;
    }

    docentes = docentes.filter(d => d.id !== id);
    guardarLista(CLAVE_DOCENTES, docentes);
    renderDocentes();
}

function abrirEdicion(id) {
    const docente = docentes.find(d => d.id === id);
    if (!docente) {
        return;
    }

    editandoId = id;
    formDocente.elements.nombre.value = docente.nombre;
    formDocente.elements.especialidad.value = docente.especialidad;
    formDocente.elements.email.value = docente.email;

    tituloModal.textContent = 'Editar docente';
    btnGuardar.textContent = 'Guardar cambios';
    modal.show();
}

renderDocentes();
