// ===== Utilidades compartidas por Docentes, Aulas y Auth =====

// Lee una lista de localStorage. Si no hay nada guardado, usa la lista inicial
function cargarLista(clave, lista_inicial) {
    const textoGuardado = localStorage.getItem(clave);
    const guardada = JSON.parse(textoGuardado);
    return guardada ?? [...lista_inicial];
}

function guardarLista(clave, lista) {
    localStorage.setItem(clave, JSON.stringify(lista));
}

// Siguiente id libre: el mayor + 1
function nuevoId(lista) {
    return lista.reduce((max, elemento) => Math.max(max, elemento.id), 0) + 1;
}

// Pinta (o limpia) los errores de un formulario. errores = { nombreDelCampo: 'mensaje' }
function mostrarErroresFormulario(form, errores) {
    const campos = form.querySelectorAll('input, textarea');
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
