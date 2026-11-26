// ===== Panel de administración: tarjetas de resumen =====
// Pide a la API las tres listas y cuenta cuántas hay. Solo el admin puede acceder (data-acceso="admin").

const estadoError = document.getElementById('estado-error');

// Pide una lista a la API; si falla lanza un error con el mensaje del servidor
async function pedirLista(url) {
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
        const datos = await respuesta.json();
        throw new Error(datos.error ?? 'No se han podido cargar los datos.');
    }
    return await respuesta.json();
}

// "1 cancelada" / "3 canceladas": el singular solo se usa cuando el número es 1
function conPlural(numero, singular, plural) {
    return `${numero} ${numero === 1 ? singular : plural}`;
}

function escribir(id, texto) {
    document.getElementById(id).textContent = texto;
}

async function cargarResumen() {
    try {
        // Las tres peticiones se lanzan a la vez y se espera a que terminen todas
        const [matriculas, usuarios, cursos] = await Promise.all([
            pedirLista('/api/matriculas'),
            pedirLista('/api/usuarios'),
            pedirLista('/api/cursos')
        ]);

        const activas = matriculas.filter(m => m.estado === 'activa').length;
        escribir('total-matriculas', activas);
        escribir('detalle-matriculas', conPlural(matriculas.length - activas, 'cancelada', 'canceladas'));

        const alumnos = usuarios.filter(u => u.rol === 'alumno').length;
        escribir('total-usuarios', usuarios.length);
        escribir('detalle-usuarios', conPlural(alumnos, 'alumno', 'alumnos'));

        const cursosActivos = cursos.filter(c => c.estado === 'activo').length;
        escribir('total-cursos', cursosActivos);
        escribir('detalle-cursos', conPlural(cursos.length - cursosActivos, 'inactivo', 'inactivos'));
    } catch (err) {
        estadoError.textContent = err.message;
        estadoError.classList.remove('d-none');
    }
}

cargarResumen();
