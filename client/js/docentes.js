// ===== Catálogo de docentes: carga los datos con fetch desde la API =====
// Solo consulta: el CRUD de docentes es voluntario y no se implementa.

const buscador      = document.getElementById('buscador');
const listaDocentes = document.getElementById('lista-docentes');
const contador      = document.getElementById('contador');
const sinResultados = document.getElementById('sin-resultados');
const aviso         = document.getElementById('aviso');

// Todos los docentes que devuelve la API; se guarda para filtrar en cliente sin volver a pedir
let todosLosDocentes = [];
let busqueda = '';

// ===== Estados de carga =====

function mostrarCargando() {
    const p = document.createElement('p');
    p.className = 'text-muted';
    p.textContent = 'Cargando docentes…';
    listaDocentes.replaceChildren(p);
    sinResultados.classList.add('d-none');
    contador.textContent = '';
}

function mostrarErrorCarga(mensajeError) {
    aviso.className = 'alert alert-danger';
    aviso.textContent = mensajeError;
    aviso.classList.remove('d-none');
    listaDocentes.replaceChildren();
    contador.textContent = '';
}

// ===== Render =====

// Crea la lista de cursos de un docente dentro de la tarjeta
function crearListaCursos(cursos) {
    if (!cursos || cursos.length === 0) {
        const p = document.createElement('p');
        p.className = 'card-text text-muted small';
        p.textContent = 'Sin cursos asignados actualmente.';
        return p;
    }

    const titulo = document.createElement('p');
    titulo.className = 'card-text small fw-semibold mb-1 mt-2';
    titulo.textContent = 'Cursos que imparte:';

    const ul = document.createElement('ul');
    ul.className = 'list-unstyled mb-0';

    for (const curso of cursos) {
        const li = document.createElement('li');
        li.className = 'small text-muted';

        const enlace = document.createElement('a');
        enlace.href = `detalle-curso.html?id=${curso.id_curso}`;
        enlace.textContent = curso.nombre;

        li.append(enlace);
        ul.append(li);
    }

    const contenedor = document.createDocumentFragment();
    contenedor.append(titulo, ul);
    return contenedor;
}

function crearTarjeta(docente) {
    const { id_docente, nombre, especialidad, email, telefono, foto, activo, cursos } = docente;

    const col = document.createElement('div');
    col.className = 'col-md-4 mb-3';

    const card = document.createElement('div');
    card.className = 'card h-100';

    // Fotografía (solo si hay ruta; hasta que salga aw_datos.sql puede ser null)
    if (foto) {
        const img = document.createElement('img');
        img.className = 'card-img-top foto-docente';
        img.src = `../${foto}`;
        img.alt = `Fotografía de ${nombre}`;
        card.append(img);
    }

    const body = document.createElement('div');
    body.className = 'card-body';

    // Título y etiqueta activo/inactivo en la misma fila
    const cabecera = document.createElement('div');
    cabecera.className = 'd-flex justify-content-between align-items-start gap-2 mb-2';

    const h5 = document.createElement('h5');
    h5.className = 'card-title mb-0';
    h5.textContent = nombre;

    const badge = document.createElement('span');
    badge.className = activo ? 'badge text-bg-success' : 'badge text-bg-secondary';
    badge.textContent = activo ? 'Activo' : 'Inactivo';

    cabecera.append(h5, badge);

    const pEspecialidad = document.createElement('p');
    pEspecialidad.className = 'card-text mb-1';
    pEspecialidad.textContent = `Especialidad: ${especialidad}`;

    const pEmail = document.createElement('p');
    pEmail.className = 'card-text text-muted mb-1';
    pEmail.textContent = email;

    const pTelefono = document.createElement('p');
    pTelefono.className = 'card-text text-muted';
    pTelefono.textContent = telefono ? `Tel. ${telefono}` : '';

    body.append(cabecera, pEspecialidad, pEmail, pTelefono, crearListaCursos(cursos));
    card.append(body);
    col.append(card);
    return col;
}

function renderDocentes() {
    const q = busqueda.trim().toLowerCase();
    const visibles = todosLosDocentes.filter(d =>
        d.nombre.toLowerCase().includes(q) ||
        d.especialidad.toLowerCase().includes(q) ||
        d.email.toLowerCase().includes(q)
    );

    const fragmento = document.createDocumentFragment();
    visibles.forEach(docente => fragmento.append(crearTarjeta(docente)));
    listaDocentes.replaceChildren(fragmento);

    // Contador
    const total = todosLosDocentes.length;
    if (q !== '') {
        contador.textContent = `${visibles.length} de ${total} docentes`;
    } else {
        contador.textContent = total === 1 ? '1 docente' : `${total} docentes`;
    }

    // Mensaje si no hay resultados
    if (visibles.length === 0) {
        sinResultados.textContent = q !== ''
            ? `Ningún docente coincide con "${busqueda.trim()}".`
            : 'Todavía no hay docentes.';
        sinResultados.classList.remove('d-none');
    } else {
        sinResultados.classList.add('d-none');
    }
}

// ===== Carga inicial con fetch =====

async function cargarDocentes() {
    mostrarCargando();
    try {
        const respuesta = await fetch('/api/docentes');
        if (!respuesta.ok) {
            const datos = await respuesta.json();
            mostrarErrorCarga(datos.error ?? 'No se han podido cargar los docentes.');
            return;
        }
        todosLosDocentes = await respuesta.json();
        aviso.classList.add('d-none');
        renderDocentes();
    } catch (err) {
        mostrarErrorCarga('Error de red. Comprueba tu conexión e inténtalo de nuevo.');
    }
}

// ===== Buscar =====
buscador.addEventListener('input', (event) => {
    busqueda = event.target.value;
    renderDocentes();
});

cargarDocentes();
