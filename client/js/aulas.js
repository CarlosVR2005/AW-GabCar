const aulas_iniciales = [
    { id: 1, nombre: 'Aula 101', capacidad: 30, ubicacion: 'Planta 1' },
    { id: 2, nombre: 'Aula 102', capacidad: 25, ubicacion: 'Planta 1' },
    { id: 3, nombre: 'Aula 201', capacidad: 20, ubicacion: 'Planta 2' },
    { id: 4, nombre: 'Laboratorio', capacidad: 15, ubicacion: 'Planta Baja' }
];

const CLAVE_AULAS = 'aw_aulas';

let aulas = cargarLista(CLAVE_AULAS, aulas_iniciales);
let busqueda = '';
let editandoId = null;

const formAula = document.getElementById('form-aula');
const buscador = document.getElementById('buscador');
const listaAulas = document.getElementById('lista-aulas');
const contador = document.getElementById('contador');
const sinResultados = document.getElementById('sin-resultados');
const modalEl = document.getElementById('modal-aula');
const tituloModal = document.getElementById('modal-aula-titulo');
const btnGuardar = formAula.querySelector('button[type="submit"]');
const modal = new bootstrap.Modal(modalEl);

// ===== Render =====
function crearTarjeta({ id, nombre, capacidad, ubicacion }) {
    const col = document.createElement('div');
    col.className = 'col-md-4 mb-3';

    const card = document.createElement('div');
    card.className = 'card h-100';

    const body = document.createElement('div');
    body.className = 'card-body';

    const h5 = document.createElement('h5');
    h5.className = 'card-title';
    h5.textContent = nombre;

    const pCapacidad = document.createElement('p');
    pCapacidad.className = 'card-text mb-1';
    pCapacidad.textContent = `Capacidad: ${capacidad} personas`;

    const pUbicacion = document.createElement('p');
    pUbicacion.className = 'card-text text-muted';
    pUbicacion.textContent = ubicacion;

    body.append(h5, pCapacidad, pUbicacion);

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

function renderAulas() {
    const q = busqueda.trim().toLowerCase();
    const visibles = aulas.filter(a =>
        a.nombre.toLowerCase().includes(q) ||
        a.ubicacion.toLowerCase().includes(q)
    );

    const fragmento = document.createDocumentFragment();
    visibles.forEach(aula => fragmento.append(crearTarjeta(aula)));
    listaAulas.replaceChildren(fragmento);

    // Contador
    let textoContador = `${aulas.length} aulas`;
    if (aulas.length === 1) {
        textoContador = '1 aula';
    }
    if (q !== '') {
        textoContador = `${visibles.length} de ${aulas.length} aulas`;
    }
    contador.textContent = textoContador;

    // Mensaje cuando no hay nada que mostrar
    if (visibles.length === 0) {
        if (q !== '') {
            sinResultados.textContent = `Ningún aula coincide con "${busqueda.trim()}".`;
        } else {
            sinResultados.textContent = 'Todavía no hay aulas.';
        }
        sinResultados.classList.remove('d-none');
    } else {
        sinResultados.classList.add('d-none');
    }
}

// ===== Validación =====
function validarNombreAula(nombre) {
    if (nombre === '') {
        return 'El nombre es obligatorio.';
    }
    if (nombre.length < 2) {
        return 'El nombre debe tener al menos 2 caracteres.';
    }
    const repetido = aulas.find(a => a.nombre.toLowerCase() === nombre.toLowerCase() && a.id !== editandoId);
    if (repetido) {
        return 'Ya existe un aula con ese nombre.';
    }
    return '';
}

function validarCapacidad(texto) {
    if (texto === '') {
        return 'La capacidad es obligatoria.';
    }
    const n = Number(texto);
    if (!Number.isInteger(n) || n <= 0) {
        return 'La capacidad debe ser un número entero mayor que 0.';
    }
    return '';
}

function validarUbicacion(ubicacion) {
    if (ubicacion === '') {
        return 'La ubicación es obligatoria.';
    }
    return '';
}

function validarAula(datos) {
    const errores = {};

    const errorNombre = validarNombreAula(datos.nombre);
    if (errorNombre !== '') {
        errores.nombre = errorNombre;
    }

    const errorCapacidad = validarCapacidad(datos.capacidad);
    if (errorCapacidad !== '') {
        errores.capacidad = errorCapacidad;
    }

    const errorUbicacion = validarUbicacion(datos.ubicacion);
    if (errorUbicacion !== '') {
        errores.ubicacion = errorUbicacion;
    }

    return errores;
}

// ===== Añadir y editar =====
formAula.addEventListener('submit', (event) => {
    event.preventDefault();

    // 1. Leer y normalizar
    const datos = {
        nombre: formAula.elements.nombre.value.trim(),
        capacidad: formAula.elements.capacidad.value.trim(),
        ubicacion: formAula.elements.ubicacion.value.trim()
    };

    // 2. Validar y 3. Feedback
    const errores = validarAula(datos);
    mostrarErroresFormulario(formAula, errores);
    if (Object.keys(errores).length > 0) {
        return;
    }

    // 4. Procesar (capacidad se guarda como número)
    if (editandoId === null) {
        const nuevaAula = {
            id: nuevoId(aulas),
            nombre: datos.nombre,
            capacidad: Number(datos.capacidad),
            ubicacion: datos.ubicacion
        };
        aulas.push(nuevaAula);
    } else {
        aulas = aulas.map(a => {
            if (a.id === editandoId) {
                return { ...a, nombre: datos.nombre, capacidad: Number(datos.capacidad), ubicacion: datos.ubicacion };
            }
            return a;
        });
    }

    guardarLista(CLAVE_AULAS, aulas);
    renderAulas();
    modal.hide();
});

// Al escribir en un campo, se le quita el aviso rojo
formAula.addEventListener('input', (event) => {
    event.target.classList.remove('is-invalid');
    event.target.removeAttribute('aria-invalid');
});

// Al cerrar el modal se deja limpio y vuelve al modo añadir
modalEl.addEventListener('hidden.bs.modal', () => {
    formAula.reset();
    mostrarErroresFormulario(formAula, {});
    editandoId = null;
    tituloModal.textContent = 'Nueva aula';
    btnGuardar.textContent = 'Enviar';
});

// ===== Borrar y editar: un único listener en el contenedor =====
listaAulas.addEventListener('click', (event) => {
    const btnBorrar = event.target.closest('.btn-borrar');
    if (btnBorrar) {
        borrarAula(Number(btnBorrar.dataset.id));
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
    renderAulas();
});

function borrarAula(id) {
    const aula = aulas.find(a => a.id === id);
    if (!aula) {
        return;
    }
    if (!confirm(`¿Borrar el aula "${aula.nombre}"?`)) {
        return;
    }

    aulas = aulas.filter(a => a.id !== id);
    guardarLista(CLAVE_AULAS, aulas);
    renderAulas();
}

function abrirEdicion(id) {
    const aula = aulas.find(a => a.id === id);
    if (!aula) {
        return;
    }

    editandoId = id;
    formAula.elements.nombre.value = aula.nombre;
    formAula.elements.capacidad.value = aula.capacidad;
    formAula.elements.ubicacion.value = aula.ubicacion;

    tituloModal.textContent = 'Editar aula';
    btnGuardar.textContent = 'Guardar cambios';
    modal.show();
}

renderAulas();
