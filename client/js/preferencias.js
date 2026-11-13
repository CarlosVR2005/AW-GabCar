// ===== Preferencias de accesibilidad: se aplican en TODAS las páginas =====
// Este script se carga en el <head>, antes de que el navegador pinte nada, para que el
// tema oscuro no "parpadee" (primero claro y luego oscuro). Por eso no depende de ningún otro script.
const CLAVE_ACCESIBILIDAD = 'aw_accesibilidad';
const TEMAS = ['claro', 'oscuro'];
const TAMANOS_FUENTE = ['normal', 'grande', 'muy-grande'];
const ACCESIBILIDAD_POR_DEFECTO = { tema: 'claro', tamanoFuente: 'normal', altoContraste: false };

// Devuelve un objeto de preferencias siempre válido: lo que no sea correcto se sustituye por el valor por defecto
function normalizarPreferencias(datos) {
    const preferencias = { ...ACCESIBILIDAD_POR_DEFECTO };
    if (TEMAS.includes(datos?.tema)) {
        preferencias.tema = datos.tema;
    }
    if (TAMANOS_FUENTE.includes(datos?.tamanoFuente)) {
        preferencias.tamanoFuente = datos.tamanoFuente;
    }
    if (typeof datos?.altoContraste === 'boolean') {
        preferencias.altoContraste = datos.altoContraste;
    }
    return preferencias;
}

function leerPreferencias() {
    try {
        return normalizarPreferencias(JSON.parse(localStorage.getItem(CLAVE_ACCESIBILIDAD)));
    } catch (error) {
        return { ...ACCESIBILIDAD_POR_DEFECTO };   // JSON roto o localStorage no disponible
    }
}

function guardarPreferenciasLocal(preferencias) {
    try {
        localStorage.setItem(CLAVE_ACCESIBILIDAD, JSON.stringify(preferencias));
    } catch (error) {
        // Si el navegador no deja guardar, las preferencias valen solo para esta página
    }
}

// Las preferencias se traducen a atributos de <html>; el CSS (stylesheet.css) hace el resto:
//   data-bs-theme  -> 'light' o 'dark' (tema de Bootstrap 5.3)
//   data-fuente    -> 'normal', 'grande' o 'muy-grande'
//   data-contraste -> 'normal' o 'alto'
function aplicarPreferencias(preferencias) {
    const html = document.documentElement;
    const oscuro = preferencias.tema === 'oscuro' || preferencias.altoContraste;   // el alto contraste parte de fondo oscuro
    html.setAttribute('data-bs-theme', oscuro ? 'dark' : 'light');
    html.dataset.fuente = preferencias.tamanoFuente;
    html.dataset.contraste = preferencias.altoContraste ? 'alto' : 'normal';
}

aplicarPreferencias(leerPreferencias());
