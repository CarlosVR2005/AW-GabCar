// aulas_iniciales, CLAVE_*, ESTADOS vienen de datos.js
// cargarLista, guardarLista, nuevoId, mostrarErroresFormulario, etc. vienen de utils.js
const CAMPOS_AULA = ['nombre', 'edificio', 'planta', 'capacidad', 'equipamiento', 'estado'];

let aulas = cargarLista(CLAVE_AULAS, aulas_iniciales);
// Los cursos se leen solo para saber si un aula está en uso antes de borrarla
const cursos = cargarLista(CLAVE_CURSOS, cursos_iniciales);
let busqueda = '';
let editandoId = null;

const formAula = document.getElementById('form-aula');
const buscador = document.getElementById('buscador');
const listaAulas = document.getElementById('lista-aulas');
const contador = document.getElementById('contador');
const sinResultados = document.getElementById('sin-resultados');
const aviso = document.getElementById('aviso');
const modalEl = document.getElementById('modal-aula');
const tituloModal = document.getElementById('modal-aula-titulo');
const btnGuardar = formAula.querySelector('button[type="submit"]');
const modal = new bootstrap.Modal(modalEl);

// Solo el administrador gestiona (añade, edita y borra); el alumno únicamente consulta
const puedeEditar = esAdmin();
document.getElementById('btn-nuevo').classList.toggle('d-none', !puedeEditar);

// ===== Render =====
// La planta se guarda como número: 0 es la planta baja
function textoPlanta(planta) {
    if (planta === 0) {
        return 'Planta baja';
    }
    return `Planta ${planta}`;
}

function crearTarjeta({ id, nombre, edificio, planta, capacidad, equipamiento, estado }) {
    const col = document.createElement('div');
    col.className = 'col-md-4 mb-3';

    const card = document.createElement('div');
    card.className = 'card h-100';

    const body = document.createElement('div');
    body.className = 'card-body';

    // Título y etiqueta de estado en la misma fila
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

    const pUbicacion = document.createElement('p');
    pUbicacion.className = 'card-text mb-1';
    pUbicacion.textContent = `${edificio} · ${textoPlanta(planta)}`;

    const pCapacidad = document.createElement('p');
    pCapacidad.className = 'card-text mb-1';
    pCapacidad.textContent = `Capacidad: ${capacidad} personas`;

    const pEquipamiento = document.createElement('p');
    pEquipamiento.className = 'card-text text-muted';
    pEquipamiento.textContent = equipamiento === '' ? 'Sin equipamiento indicado' : equipamiento;

    body.append(cabecera, pUbicacion, pCapacidad, pEquipamiento);

    card.append(body);
    if (puedeEditar) {
        card.append(crearPieGestion(id));
    }
    col.append(card);
    return col;
}

function renderAulas() {
    const q = busqueda.trim().toLowerCase();
    const visibles = aulas.filter(a =>
        a.nombre.toLowerCase().includes(q) ||
        a.edificio.toLowerCase().includes(q) ||
        a.equipamiento.toLowerCase().includes(q)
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

// ===== Validación: cada función comprueba un solo campo y devuelve el error, o '' =====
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

function validarEdificio(edificio) {
    if (edificio === '') {
        return 'El edificio es obligatorio.';
    }
    return '';
}

function validarPlanta(texto) {
    if (texto === '') {
        return 'La planta es obligatoria (0 para la planta baja).';
    }
    const n = Number(texto);
    if (!Number.isInteger(n) || n < 0) {
        return 'La planta debe ser un número entero, 0 o mayor (0 = planta baja).';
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

function validarEstado(estado) {
    if (!ESTADOS.includes(estado)) {
        return 'Elige un estado válido.';
    }
    return '';
}

// El equipamiento es opcional, así que no tiene validación
function validarAula(datos) {
    return juntarErrores({
        nombre: validarNombreAula(datos.nombre),
        edificio: validarEdificio(datos.edificio),
        planta: validarPlanta(datos.planta),
        capacidad: validarCapacidad(datos.capacidad),
        estado: validarEstado(datos.estado)
    });
}

// ===== Añadir y editar =====
formAula.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!puedeEditar) {
        return;
    }

    // 1. Leer y normalizar
    const datos = leerFormulario(formAula, CAMPOS_AULA);

    // 2. Validar y 3. Feedback
    const errores = validarAula(datos);
    mostrarErroresFormulario(formAula, errores);
    if (Object.keys(errores).length > 0) {
        return;
    }

    // 4. Procesar (planta y capacidad se guardan como número)
    const aulaGuardada = {
        nombre: datos.nombre,
        edificio: datos.edificio,
        planta: Number(datos.planta),
        capacidad: Number(datos.capacidad),
        equipamiento: datos.equipamiento,
        estado: datos.estado
    };

    if (editandoId === null) {
        aulas.push({ id: nuevoId(aulas), ...aulaGuardada });
    } else {
        aulas = aulas.map(a => {
            if (a.id === editandoId) {
                return { ...a, ...aulaGuardada };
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
    if (!puedeEditar) {
        return;
    }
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

    // Regla de negocio: no se borra un aula asignada a un curso activo
    const cursosActivos = cursos.filter(c => c.aulaId === id && c.estado === 'activo');
    if (cursosActivos.length > 0) {
        const nombres = cursosActivos.map(c => c.nombre).join(', ');
        mostrarMensaje(aviso, 'danger', `No se puede borrar el aula "${aula.nombre}": está asignada a un curso activo (${nombres}).`);
        return;
    }

    if (!confirm(`¿Borrar el aula "${aula.nombre}"?`)) {
        return;
    }

    aulas = aulas.filter(a => a.id !== id);
    guardarLista(CLAVE_AULAS, aulas);
    aviso.classList.add('d-none');
    renderAulas();
}

function abrirEdicion(id) {
    const aula = aulas.find(a => a.id === id);
    if (!aula) {
        return;
    }

    editandoId = id;
    rellenarFormulario(formAula, CAMPOS_AULA, aula);

    tituloModal.textContent = 'Editar aula';
    btnGuardar.textContent = 'Guardar cambios';
    modal.show();
}

renderAulas();
