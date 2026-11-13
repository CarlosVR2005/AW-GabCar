# AW-GabCar

Web de un centro de formación profesional de la Comunidad de Madrid. Práctica obligatoria de la asignatura Aplicaciones Web (4º curso).

Permite consultar la oferta de cursos, docentes y aulas, y tendrá registro, inicio de sesión, matrícula de alumnos y un panel de administración.

## Autores

- Carlos Vizcaino Rigol
- Gabriel Fuertes Gonzalez

## Estado

Microhito 2: gestión dinámica de datos en el frontend. Cursos, docentes y aulas se gestionan con arrays de objetos (añadir, buscar, editar y borrar) con validación de formularios en JavaScript. Registro y login con un array de usuarios.

Modelo de datos ampliado según la especificación (§3.3): cada entidad tiene ya todos sus campos y los cursos se relacionan con un docente y un aula mediante `docenteId` y `aulaId`. Reglas de negocio aplicadas: no se borra un docente con cursos asociados, no se borra un aula asignada a un curso activo, las plazas de un curso no superan la capacidad de su aula y un usuario inactivo no puede iniciar sesión. Los datos se guardan en `localStorage`, así que sobreviven a la recarga. Todavía no hay servidor HTTP: los datos viven en el navegador.

Sesión y permisos: el login guarda la sesión del usuario (`sessionStorage`, solo su id) y lleva a cada rol a su zona. La cabecera (navbar) y el pie están escritos en el HTML de cada página; `navbar.js` solo oculta las opciones que no corresponden al rol, escribe el saludo y gestiona «Cerrar sesión». Las páginas privadas exigen sesión y las de administración exigen rol `admin`. En cursos, docentes y aulas solo el administrador puede añadir, editar y borrar; el alumno solo consulta.

Accesibilidad: la página `accesibilidad.html` permite elegir tema claro u oscuro, tamaño de texto (100, 125 o 150 %) y alto contraste. Los cambios se aplican al momento en toda la web y se guardan en `localStorage` (clave `aw_accesibilidad`) y, si hay sesión, en el perfil del usuario. Al iniciar sesión se cargan las preferencias de la cuenta. Hay un enlace «Saltar al contenido principal» para la navegación con teclado.

Microhito 3: entorno backend con Node.js preparado en `server/` (`package.json`, `package-lock.json` y `app.js`, que se ejecuta desde la terminal). Aún sin Express ni API REST.

## Datos guardados (localStorage)

| Clave | Contenido |
| --- | --- |
| `aw_cursos_v2` | Array de cursos |
| `aw_docentes_v2` | Array de docentes |
| `aw_aulas_v2` | Array de aulas |
| `aw_usuarios_v2` | Array de usuarios registrados |
| `aw_accesibilidad` | Preferencias de accesibilidad activas en este navegador |

Las claves llevan `_v2` porque el modelo de datos cambió al añadir campos; así no se mezclan con los datos de versiones anteriores.

## Modelo de datos

| Entidad | Campos |
| --- | --- |
| Usuario | `id`, `nombre`, `apellidos`, `email`, `password`, `telefono`, `rol`, `fechaAlta`, `estado`, `accesibilidad` |
| Docente | `id`, `nombre`, `apellidos`, `especialidad`, `email`, `telefono`, `foto`, `estado` |
| Aula | `id`, `nombre`, `edificio`, `planta`, `capacidad`, `equipamiento`, `estado` |
| Curso | `id`, `nombre`, `descripcion`, `docenteId`, `aulaId`, `fechaInicio`, `fechaFin`, `horario`, `plazas`, `foto`, `estado` |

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
│   │   ├── datos.js         Claves de localStorage y datos iniciales de todas las entidades
│   │   ├── preferencias.js  Aplica tema, tamaño de texto y contraste (se carga en el <head> de todas las páginas)
│   │   ├── accesibilidad.js Panel de accesibilidad
│   │   ├── sesion.js        Sesión, rol del usuario, control de acceso y avisos entre páginas
│   │   ├── navbar.js        Ajusta la navbar según la sesión (visibilidad por rol, saludo, cerrar sesión)
│   │   ├── utils.js         Funciones compartidas (cargarLista, guardarLista, nuevoId, mostrarErroresFormulario, leerFormulario...)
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

Cada página declara en su `<body>` su nivel de acceso (`data-acceso`) y la ruta de vuelta a `client/` (`data-raiz`): `publica` (cualquiera), `privada` (usuario con sesión) o `admin` (solo administradores).

| Zona | Páginas |
|---|---|
| Pública | `index`, `login`, `registro`, `accesibilidad` |
| Privada (cualquier usuario con sesión) | `cursos`, `docentes`, `aulas`, `perfil`, `mis-matriculas` |
| Administración (`pages/`, prefijo `admin-`) | `admin-dashboard`, `admin-cursos`, `admin-docentes`, `admin-aulas`, `admin-matriculas`, `admin-usuarios`, `admin-estadisticas`, `admin-importar` |
