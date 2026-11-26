// ===== Utilidades compartidas por Cursos, Docentes, Aulas y Auth =====

// Pinta (o limpia) los errores de un formulario. errores = { nombreDelCampo: 'mensaje' }
function mostrarErroresFormulario(form, errores) {
    const campos = form.querySelectorAll('input, textarea, select');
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

// ===== Utilidades añadidas con el modelo de datos ampliado =====

// Muestra un mensaje de éxito ('success') o de error ('danger') en un <div role="alert">
function mostrarMensaje(contenedor, tipo, texto) {
    contenedor.className = `alert alert-${tipo}`;
    contenedor.textContent = texto;
}

// '2027-01-11' -> '11/01/2027' (se trocea el texto: así no hay problemas de zona horaria)
function formatearFecha(fechaISO) {
    const [anio, mes, dia] = fechaISO.split('-');
    return `${dia}/${mes}/${anio}`;
}

// Rellena un <select> con una lista: una opción vacía de aviso y una por elemento.
// textoDe es la función que decide qué texto se ve en cada opción y campoId es la propiedad
// del elemento que hace de valor de la opción (por ejemplo 'id_docente').
function rellenarSelect(select, lista, textoInicial, textoDe, campoId) {
    const opciones = [new Option(textoInicial, '')];
    for (const elemento of lista) {
        opciones.push(new Option(textoDe(elemento), elemento[campoId]));
    }
    select.replaceChildren(...opciones);
}

// Lee de un formulario los campos indicados y devuelve un objeto { campo: valor sin espacios sobrantes }
function leerFormulario(form, campos) {
    const datos = {};
    for (const campo of campos) {
        datos[campo] = form.elements[campo].value.trim();
    }
    return datos;
}

// Al revés: copia un objeto (un curso, un docente...) a los campos del formulario
function rellenarFormulario(form, campos, objeto) {
    for (const campo of campos) {
        form.elements[campo].value = objeto[campo];
    }
}

// Recibe { campo: mensajeDeError } (con '' si el campo está bien) y devuelve solo los que tienen error
function juntarErrores(comprobaciones) {
    const errores = {};
    for (const [campo, mensaje] of Object.entries(comprobaciones)) {
        if (mensaje !== '') {
            errores[campo] = mensaje;
        }
    }
    return errores;
}
