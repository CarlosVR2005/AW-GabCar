// ===== Claves de localStorage y datos iniciales (compartidos por todas las páginas) =====
// Las claves llevan "_v2" porque el modelo de datos ha cambiado (hay campos nuevos).
// Con una clave nueva no se mezclan los datos antiguos (incompletos) con los nuevos.
const CLAVE_USUARIOS = 'aw_usuarios_v2';
const CLAVE_DOCENTES = 'aw_docentes_v2';
const CLAVE_AULAS = 'aw_aulas_v2';
const CLAVE_CURSOS = 'aw_cursos_v2';

// Valores permitidos del campo "estado" (docentes, aulas, cursos y usuarios)
const ESTADOS = ['activo', 'inactivo'];

// ACCESIBILIDAD_POR_DEFECTO (preferencias con las que nace cada usuario) viene de preferencias.js

const usuarios_iniciales = [
    {
        id: 1, nombre: 'Administrador', apellidos: 'del Centro', email: 'admin@centro.es',
        password: 'admin1234', telefono: '', rol: 'admin', fechaAlta: '2026-09-01',
        estado: 'activo', accesibilidad: { ...ACCESIBILIDAD_POR_DEFECTO }
    },
    {
        id: 2, nombre: 'Alumno', apellidos: 'de Ejemplo', email: 'alumno@centro.es',
        password: 'alumno1234', telefono: '', rol: 'alumno', fechaAlta: '2026-09-01',
        estado: 'activo', accesibilidad: { ...ACCESIBILIDAD_POR_DEFECTO }
    }
];

const docentes_iniciales = [
    {
        id: 1, nombre: 'Ana', apellidos: 'Pérez García', especialidad: 'HTML y CSS',
        email: 'ana.perez@centro.es', telefono: '600111222',
        foto: 'https://picsum.photos/seed/ana/600/400', estado: 'activo'
    },
    {
        id: 2, nombre: 'Luis', apellidos: 'Gómez Martín', especialidad: 'JavaScript',
        email: 'luis.gomez@centro.es', telefono: '600333444',
        foto: 'https://picsum.photos/seed/luis/600/400', estado: 'activo'
    },
    {
        id: 3, nombre: 'Marta', apellidos: 'Ruiz Sánchez', especialidad: 'Node.js y bases de datos',
        email: 'marta.ruiz@centro.es', telefono: '600555666',
        foto: 'https://picsum.photos/seed/marta/600/400', estado: 'activo'
    }
];

const aulas_iniciales = [
    { id: 1, nombre: 'Aula 101', edificio: 'Edificio A', planta: 1, capacidad: 30, equipamiento: 'Proyector y pizarra', estado: 'activo' },
    { id: 2, nombre: 'Aula 102', edificio: 'Edificio A', planta: 1, capacidad: 25, equipamiento: 'Proyector y pizarra', estado: 'activo' },
    { id: 3, nombre: 'Aula 201', edificio: 'Edificio A', planta: 2, capacidad: 20, equipamiento: 'Pizarra digital', estado: 'activo' },
    { id: 4, nombre: 'Laboratorio', edificio: 'Edificio B', planta: 0, capacidad: 15, equipamiento: 'Ordenadores, proyector y pizarra', estado: 'activo' }
];

// docenteId y aulaId apuntan al id de un docente y de un aula (así se relacionan las tablas)
const cursos_iniciales = [
    {
        id: 1, nombre: 'HTML', descripcion: 'Curso de 8 sesiones de 3h para pasar de 0 a experto estructura de proyectos',
        docenteId: 1, aulaId: 1, fechaInicio: '2027-01-11', fechaFin: '2027-02-26',
        horario: 'Lunes y miércoles, 16:00-19:00', plazas: 25,
        foto: 'https://picsum.photos/seed/html/600/400', estado: 'activo'
    },
    {
        id: 2, nombre: 'CSS', descripcion: 'Curso de 5 sesiones de 2h para pasar de 0 a experto en estilado con CSS',
        docenteId: 1, aulaId: 2, fechaInicio: '2027-03-01', fechaFin: '2027-03-31',
        horario: 'Martes y jueves, 16:00-18:00', plazas: 20,
        foto: 'https://picsum.photos/seed/css/600/400', estado: 'activo'
    },
    {
        id: 3, nombre: 'JAVASCRIPT', descripcion: 'Curso de 8 sesiones de 3h para pasar de 0 a experto en javascript',
        docenteId: 2, aulaId: 3, fechaInicio: '2027-04-05', fechaFin: '2027-05-14',
        horario: 'Lunes y miércoles, 16:00-19:00', plazas: 20,
        foto: 'https://picsum.photos/seed/js/600/400', estado: 'activo'
    },
    {
        id: 4, nombre: 'NODE.JS', descripcion: 'Curso de 8 sesiones de 3h para pasar de 0 a experto en node.js',
        docenteId: 3, aulaId: 4, fechaInicio: '2027-05-17', fechaFin: '2027-06-25',
        horario: 'Martes y jueves, 16:00-19:00', plazas: 15,
        foto: 'https://picsum.photos/seed/node/600/400', estado: 'activo'
    }
];
