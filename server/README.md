# server/

Backend de la práctica (Node.js). De momento es solo el **entorno preparado**
(microhito 3): proyecto Node inicializado y un script que se ejecuta desde la
terminal. El servidor Express, la API REST y MariaDB se añadirán más adelante.

## Requisitos

- [Node.js](https://nodejs.org) (versión LTS). Comprobar con `node -v` y `npm -v`.

## Instalación y ejecución

Desde la carpeta `server/`:

```
npm install     # instala las dependencias de package.json (crea node_modules/)
npm start       # ejecuta app.js con Node
```

Salida esperada de `npm start`:

```
AW-GabCar · backend Node.js preparado
Versión de Node: v22.x.x
Ejecutado el: dd/mm/aaaa, hh:mm:ss
```

Opcional, durante el desarrollo (reinicia solo al guardar cambios):

```
npm run dev     # nodemon app.js
```

## Estructura actual

```
server/
├── app.js              Punto de entrada (ahora un script de comprobación; luego, el servidor Express)
├── package.json        Metadatos del proyecto, scripts (start, dev) y dependencias
├── package-lock.json   Versiones exactas de las dependencias instaladas
└── data/               SQL, diccionario de datos y JSON iniciales (los publica el profesorado)
```

Dependencias: solo `nodemon` (de desarrollo, para `npm run dev`).

`node_modules/` no se sube a Git ni se incluye en el ZIP de entrega: se
regenera con `npm install`.

## Estructura prevista (cuando llegue la API)

Cuando el profesorado publique en el Campus Virtual la "estructura recomendada
del proyecto", adapta las carpetas a lo que se indique allí.

```
server/
├── app.js              -> punto de entrada de Express
├── routes/             -> definición de endpoints (cursos, docentes, aulas, usuarios, matriculas)
├── controllers/        -> lógica de negocio de cada ruta
├── models/             -> acceso a la base de datos (MariaDB)
├── config/             -> conexión a BD, variables de entorno
└── data/               -> aw_practica.sql, diccionario de datos, JSON iniciales
```
