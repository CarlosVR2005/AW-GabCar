const cursos = [];

const formCurso = document.getElementById('form-curso');
const listaCursos = document.getElementById('lista-cursos');
const modalEl = document.getElementById('modal-curso');
const modal = new bootstrap.Modal(modalEl);

function renderCursos() {
    listaCursos.innerHTML = '';
    cursos.forEach(curso => {
        const col = document.createElement('div');
        col.className = 'col-md-4 mb-3';
        col.innerHTML = `
            <div class="card h-100">
                <img src="${curso.foto}" class="card-img-top" alt="${curso.titulo}">
                <div class="card-body">
                    <h5 class="card-title">${curso.titulo}</h5>
                    <p class="card-text">${curso.descripcion}</p>
                </div>
            </div>`;
        listaCursos.appendChild(col);
    });
}

// Al enviar el formulario: crea el objeto y lo mete en el array
formCurso.addEventListener('submit', (e) => {
    e.preventDefault();

    const curso = {
        titulo: document.getElementById('curso-titulo').value.trim(),
        descripcion: document.getElementById('curso-descripcion').value.trim(),
        foto: document.getElementById('curso-foto').value.trim()
    };

    cursos.push(curso);
    renderCursos();

    formCurso.reset();
    modal.hide();
});
