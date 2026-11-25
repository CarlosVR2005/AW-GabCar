// Página "Accesibilidad": el formulario cambia las preferencias y se aplican al momento.
// leerPreferencias, aplicarPreferencias... vienen de preferencias.js
// Las preferencias se guardan solo en este navegador (localStorage): la tabla usuarios no tiene campos para ellas.
const formAccesibilidad = document.getElementById('form-accesibilidad');
const btnRestablecer = document.getElementById('btn-restablecer');
const estadoGuardado = document.getElementById('estado-guardado');
const dondeSeGuardan = document.getElementById('donde-se-guardan');

// Copia unas preferencias a los controles del formulario
function mostrarEnFormulario(preferencias) {
    rellenarFormulario(formAccesibilidad, ['tema', 'tamanoFuente'], preferencias);   // en un grupo de radios, .value marca la opción
    formAccesibilidad.elements.altoContraste.checked = preferencias.altoContraste;   // la casilla no usa .value, usa .checked
}

// Lee los controles y devuelve las preferencias que ha elegido el usuario
function leerDelFormulario() {
    const eleccion = leerFormulario(formAccesibilidad, ['tema', 'tamanoFuente']);
    eleccion.altoContraste = formAccesibilidad.elements.altoContraste.checked;
    return normalizarPreferencias(eleccion);
}

// Aplica las preferencias y las guarda en el navegador
function guardarYAplicar(preferencias) {
    aplicarPreferencias(preferencias);
    guardarPreferenciasLocal(preferencias);
    estadoGuardado.textContent = 'Preferencias guardadas.';
}

// Cualquier cambio en un radio o en la casilla dispara "change" y sube hasta el formulario
formAccesibilidad.addEventListener('change', () => {
    guardarYAplicar(leerDelFormulario());
});

btnRestablecer.addEventListener('click', () => {
    const porDefecto = { ...ACCESIBILIDAD_POR_DEFECTO };
    mostrarEnFormulario(porDefecto);
    guardarYAplicar(porDefecto);
    estadoGuardado.textContent = 'Valores por defecto restablecidos.';
});

// Al cargar: el formulario refleja lo que hay guardado, y se explica dónde se guardan los cambios
mostrarEnFormulario(leerPreferencias());
dondeSeGuardan.textContent = 'Se guardan en este navegador: se aplican en todas las páginas, con o sin sesión.';
