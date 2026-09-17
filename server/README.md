# server/

Aquí irá el backend (Node.js + Express + MariaDB) a partir de la fase
correspondiente del curso. Cuando el profesorado publique en el Campus
Virtual la "estructura recomendada del proyecto", revisa este README y
adapta las carpetas de abajo a lo que se indique allí (puede que pidan
nombres o subcarpetas concretas).

Estructura orientativa prevista:

server/
├── app.js              -> punto de entrada de Express
├── package.json
├── routes/              -> definición de endpoints (cursos.js, docentes.js, aulas.js, usuarios.js, matriculas.js)
├── controllers/         -> lógica de negocio de cada ruta
├── models/               -> acceso a la base de datos (MariaDB)
├── config/               -> conexión a BD, variables de entorno
└── data/                 -> aw_practica.sql, diccionario de datos, JSON iniciales (docentes.json, cursos.json, aulas.json)

No subir node_modules al ZIP de entrega.
