// ===== Catálogo de aulas: carga los datos con fetch desde la API =====
// Solo consulta: el CRUD de aulas es voluntario y no se implementa.

const buscador    = document.getElementById('buscador');
const listaAulas  = document.getElementById('lista-aulas');
const contador    = document.getElementById('contador');
const sinResultados = document.getElementById('sin-resultados');
const aviso       = document.getElementById('aviso');

let todasLasAulas = [];
let busqueda = '';

// ===== Estados de carga =====

function mostrarCargando() {
    const p = document.createElement('p');
    p.className = 'text-muted';
    p.textContent = 'Cargando aulas…';
    listaAulas.replaceChildren(p);
    sinResultados.classList.add('d-none');
    contador.textContent = '';
}

function mostrarErrorCarga(mensajeError) {
    aviso.className = 'alert alert-danger';
    aviso.textContent = mensajeError;
    aviso.classList.remove('d-none');
    listaAulas.replaceChildren();
    contador.textContent = '';
}

// ===== Render =====

// La planta se guarda como texto en la BD (columna VARCHAR); se muestra tal cual
function textoPlanta(planta) {
    if (planta === '0' || planta === 0) {
        return 'Planta baja';
    }
    return `Planta ${planta}`;
}

function crearTarjeta({ id_aula, nombre, edificio, planta, capacidad, equipamiento, estado }) {
    const col = document.createElement('div');
    col.className = 'col-md-4 mb-3';

    const card = document.createElement('div');
    card.className = 'card h-100';

    const body = document.createElement('div');
    body.className = 'card-body';

    // Título y etiqueta de estado: 'activa' / 'inactiva' (en femenino, según el SQL oficial)
    const cabecera = document.createElement('div');
    cabecera.className = 'd-flex justify-content-between align-items-start gap-2 mb-2';

    const h5 = document.createElement('h5');
    h5.className = 'card-title mb-0';
    h5.textContent = nombre;

    const badge = document.createElement('span');
    badge.className = estado === 'activa' ? 'badge text-bg-success' : 'badge text-bg-secondary';
    badge.textContent = estado === 'activa' ? 'Activa' : 'Inactiva';

    cabecera.append(h5, badge);

    const pUbicacion = document.createElement('p');
    pUbicacion.className = 'card-text mb-1';
    pUbicacion.textContent = `${edificio} · ${textoPlanta(planta)}`;

    const pCapacidad = document.createElement('p');
    pCapacidad.className = 'card-text mb-1';
    pCapacidad.textContent = `Capacidad: ${capacidad} personas`;

    const pEquipamiento = document.createElement('p');
    pEquipamiento.className = 'card-text text-muted';
    pEquipamiento.textContent = equipamiento ? equipamiento : 'Sin equipamiento indicado';

    body.append(cabecera, pUbicacion, pCapacidad, pEquipamiento);
    card.append(body);
    col.append(card);
    return col;
}

function renderAulas() {
    const q = busqueda.trim().toLowerCase();
    // Solo se busca por el nombre: tiene que empezar por lo escrito (igual que en Cursos y Docentes)
    const visibles = todasLasAulas.filter(a => a.nombre.toLowerCase().startsWith(q));

    const fragmento = document.createDocumentFragment();
    visibles.forEach(aula => fragmento.append(crearTarjeta(aula)));
    listaAulas.replaceChildren(fragmento);

    const total = todasLasAulas.length;
    if (q !== '') {
        contador.textContent = `${visibles.length} de ${total} aulas`;
    } else {
        contador.textContent = total === 1 ? '1 aula' : `${total} aulas`;
    }

    if (visibles.length === 0) {
        sinResultados.textContent = q !== ''
            ? `Ningún aula coincide con "${busqueda.trim()}".`
            : 'Todavía no hay aulas.';
        sinResultados.classList.remove('d-none');
    } else {
        sinResultados.classList.add('d-none');
    }
}

// ===== Carga inicial con fetch =====

async function cargarAulas() {
    mostrarCargando();
    try {
        const respuesta = await fetch('/api/aulas');
        if (!respuesta.ok) {
            const datos = await respuesta.json();
            mostrarErrorCarga(datos.error ?? 'No se han podido cargar las aulas.');
            return;
        }
        todasLasAulas = await respuesta.json();
        aviso.classList.add('d-none');
        renderAulas();
    } catch (err) {
        mostrarErrorCarga('Error de red. Comprueba tu conexión e inténtalo de nuevo.');
    }
}

// ===== Buscar =====
buscador.addEventListener('input', (event) => {
    busqueda = event.target.value;
    renderAulas();
});

cargarAulas();
