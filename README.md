# AW-GabCar

Web de un centro de formación profesional de la Comunidad de Madrid. Práctica obligatoria de la asignatura Aplicaciones Web (4º curso).

Permite consultar la oferta de cursos, docentes y aulas, y tendrá registro, inicio de sesión, matrícula de alumnos y un panel de administración.

## Autores

- Carlos Vizcaino Rigol
- Gabriel Fuertes Gonzalez

## Estado

Microhito 2: gestión dinámica de datos en el frontend. Cursos, docentes y aulas se gestionan con arrays de objetos (añadir, buscar, editar y borrar) con validación de formularios en JavaScript. Registro y login con un array de usuarios. Los datos se guardan en `localStorage`, así que sobreviven a la recarga. Todavía no hay servidor HTTP: los datos viven en el navegador.

Microhito 3: entorno backend con Node.js preparado en `server/` (`package.json`, `package-lock.json` y `app.js`, que se ejecuta desde la terminal). Aún sin Express ni API REST.

## Datos guardados (localStorage)

| Clave | Contenido |
| --- | --- |
| `aw_cursos` | Array de cursos |
| `aw_docentes` | Array de docentes |
| `aw_aulas` | Array de aulas |
| `aw_usuarios` | Array de usuarios registrados |

Para volver a los datos de ejemplo: `localStorage.clear()` en la consola del navegador y recargar.

Usuarios de ejemplo: `admin@centro.es` / `admin1234` y `alumno@centro.es` / `alumno1234`.

## Estructura

```
AW-GabCar/
├── .gitignore               Excluye node_modules/ y .env
├── client/                  Frontend (HTML, CSS y JS, con Bootstrap 5.3 por CDN)
│   ├── index.html           Portada
│   ├── css/stylesheet.css   Estilos propios
│   ├── img/                 Imágenes (logotipo)
│   ├── js/
│   │   ├── utils.js         Funciones compartidas (cargarLista, guardarLista, nuevoId, mostrarErroresFormulario)
│   │   ├── cursos.js        Gestión de cursos (Carlos)
│   │   ├── docentes.js      Gestión de docentes
│   │   ├── aulas.js         Gestión de aulas
│   │   └── auth.js          Registro e inicio de sesión
│   └── pages/
│       ├── cursos.html, docentes.html, aulas.html     Páginas públicas con gestión dinámica
│       ├── login.html, registro.html                  Acceso con validación
│       ├── admin-*.html     Panel de administración
│       └── perfil, mis-matriculas, accesibilidad    Área del alumno
└── server/                  Backend (Node.js; más adelante Express + MariaDB)
    ├── app.js               Punto de entrada (de momento, script de comprobación)
    ├── package.json         Proyecto Node: metadatos, scripts y dependencias
    ├── package-lock.json    Versiones exactas de las dependencias
    └── data/                SQL, diccionario de datos y JSON iniciales
```

## Cómo ejecutarlo

### Frontend

Abre las páginas con **Live Server** (clic derecho > «Open with Live Server» en VS Code). No las abras con doble clic: `localStorage` se comporta distinto con el protocolo `file://`.

### Backend (Node.js)

Requiere [Node.js](https://nodejs.org) (LTS). Desde la raíz del proyecto:

```
cd server
npm install
npm start
```

`npm start` ejecuta `server/app.js` y muestra un mensaje en la terminal. Más detalles en [`server/README.md`](server/README.md).

## Páginas

| Zona | Páginas |
|---|---|
| Pública | `index`, `cursos`, `docentes`, `aulas`, `login`, `registro` |
| Administración (`pages/`, prefijo `admin-`) | `admin-dashboard`, `admin-cursos`, `admin-docentes`, `admin-aulas`, `admin-matriculas`, `admin-usuarios`, `admin-estadisticas`, `admin-importar` |
| Alumno (`pages/`) | `perfil`, `mis-matriculas`, `accesibilidad` |
