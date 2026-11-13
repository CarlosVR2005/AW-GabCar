// docentes_iniciales, CLAVE_*, ESTADOS vienen de datos.js
// cargarLista, guardarLista, nuevoId, mostrarErroresFormulario, etc. vienen de utils.js
const CAMPOS_DOCENTE = ['nombre', 'apellidos', 'especialidad', 'email', 'telefono', 'foto', 'estado'];

let docentes = cargarLista(CLAVE_DOCENTES, docentes_iniciales);
// Los cursos se leen solo para saber si un docente imparte alguno antes de borrarlo
const cursos = cargarLista(CLAVE_CURSOS, cursos_iniciales);
let busqueda = '';
let editandoId = null;

const formDocente = document.getElementById('form-docente');
const buscador = document.getElementById('buscador');
const listaDocentes = document.getElementById('lista-docentes');
const contador = document.getElementById('contador');
const sinResultados = document.getElementById('sin-resultados');
const aviso = document.getElementById('aviso');
const modalEl = document.getElementById('modal-docente');
const tituloModal = document.getElementById('modal-docente-titulo');
const btnGuardar = formDocente.querySelector('button[type="submit"]');
const modal = new bootstrap.Modal(modalEl);

// Solo el administrador gestiona (añade, edita y borra); el alumno únicamente consulta
const puedeEditar = esAdmin();
document.getElementById('btn-nuevo').classList.toggle('d-none', !puedeEditar);

// ===== Render =====
function crearTarjeta(docente) {
    const { id, especialidad, email, telefono, foto, estado } = docente;

    const col = document.createElement('div');
    col.className = 'col-md-4 mb-3';

    const card = document.createElement('div');
    card.className = 'card h-100';

    const img = document.createElement('img');
    img.className = 'card-img-top';
    img.src = foto;
    img.alt = `Fotografía de ${nombreCompleto(docente)}`;

    const body = document.createElement('div');
    body.className = 'card-body';

    const cabecera = document.createElement('div');
    cabecera.className = 'd-flex justify-content-between align-items-start gap-2 mb-2';

    const h5 = document.createElement('h5');
    h5.className = 'card-title mb-0';
    h5.textContent = nombreCompleto(docente);

    const badge = document.createElement('span');
    if (estado === 'activo') {
        badge.className = 'badge text-bg-success';
    } else {
        badge.className = 'badge text-bg-secondary';
    }
    badge.textContent = estado;

    cabecera.append(h5, badge);

    const pEspecialidad = document.createElement('p');
    pEspecialidad.className = 'card-text mb-1';
    pEspecialidad.textContent = `Especialidad: ${especialidad}`;

    const pEmail = document.createElement('p');
    pEmail.className = 'card-text text-muted mb-1';
    pEmail.textContent = email;

    const pTelefono = document.createElement('p');
    pTelefono.className = 'card-text text-muted';
    pTelefono.textContent = `Tel. ${telefono}`;

    body.append(cabecera, pEspecialidad, pEmail, pTelefono);

    card.append(img, body);
    if (puedeEditar) {
        card.append(crearPieGestion(id));
    }
    col.append(card);
    return col;
}

function renderDocentes() {
    const q = busqueda.trim().toLowerCase();
    const visibles = docentes.filter(d =>
        nombreCompleto(d).toLowerCase().includes(q) ||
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
    if (nombre.length < 2) {
        return 'El nombre debe tener al menos 2 caracteres.';
    }
    return '';
}

// Además de comprobar los apellidos, evita dos docentes con el mismo nombre y apellidos
function validarApellidos(apellidos, nombre) {
    if (apellidos === '') {
        return 'Los apellidos son obligatorios.';
    }
    if (apellidos.length < 2) {
        return 'Los apellidos deben tener al menos 2 caracteres.';
    }
    const repetido = docentes.find(d =>
        d.nombre.toLowerCase() === nombre.toLowerCase() &&
        d.apellidos.toLowerCase() === apellidos.toLowerCase() &&
        d.id !== editandoId
    );
    if (repetido) {
        return 'Ya existe un docente con ese nombre y apellidos.';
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

// Teléfono español: exactamente 9 dígitos
function validarTelefono(telefono) {
    if (telefono === '') {
        return 'El teléfono es obligatorio.';
    }
    if (!/^[0-9]{9}$/.test(telefono)) {
        return 'El teléfono debe tener 9 dígitos, sin espacios ni prefijo.';
    }
    return '';
}

function validarFoto(foto) {
    if (foto === '') {
        return 'La URL de la fotografía es obligatoria.';
    }
    if (formDocente.elements.foto.validity.typeMismatch) {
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

function validarDocente(datos) {
    return juntarErrores({
        nombre: validarNombre(datos.nombre),
        apellidos: validarApellidos(datos.apellidos, datos.nombre),
        especialidad: validarEspecialidad(datos.especialidad),
        email: validarEmail(datos.email),
        telefono: validarTelefono(datos.telefono),
        foto: validarFoto(datos.foto),
        estado: validarEstado(datos.estado)
    });
}

// ===== Añadir y editar =====
formDocente.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!puedeEditar) {
        return;
    }

    // 1. Leer y normalizar (al teléfono se le quitan los espacios: "600 111 222" -> "600111222")
    const datos = leerFormulario(formDocente, CAMPOS_DOCENTE);
    datos.telefono = datos.telefono.replace(/\s/g, '');

    // 2. Validar y 3. Feedback
    const errores = validarDocente(datos);
    mostrarErroresFormulario(formDocente, errores);
    if (Object.keys(errores).length > 0) {
        return;
    }

    // 4. Procesar
    if (editandoId === null) {
        docentes.push({ id: nuevoId(docentes), ...datos });
    } else {
        docentes = docentes.map(d => {
            if (d.id === editandoId) {
                return { ...d, ...datos };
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
    if (!puedeEditar) {
        return;
    }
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

    // Regla de negocio: no se borra un docente que tiene cursos asociados (hay que reasignarlos antes)
    const cursosDelDocente = cursos.filter(c => c.docenteId === id);
    if (cursosDelDocente.length > 0) {
        const nombres = cursosDelDocente.map(c => c.nombre).join(', ');
        mostrarMensaje(aviso, 'danger', `No se puede borrar a ${nombreCompleto(docente)}: tiene cursos asociados (${nombres}). Reasígnalos a otro docente antes de borrarlo.`);
        return;
    }

    if (!confirm(`¿Borrar al docente "${nombreCompleto(docente)}"?`)) {
        return;
    }

    docentes = docentes.filter(d => d.id !== id);
    guardarLista(CLAVE_DOCENTES, docentes);
    aviso.classList.add('d-none');
    renderDocentes();
}

function abrirEdicion(id) {
    const docente = docentes.find(d => d.id === id);
    if (!docente) {
        return;
    }

    editandoId = id;
    rellenarFormulario(formDocente, CAMPOS_DOCENTE, docente);

    tituloModal.textContent = 'Editar docente';
    btnGuardar.textContent = 'Guardar cambios';
    modal.show();
}

renderDocentes();
