===============================================================================
 CENTRO DE FORMACIÓN · PRÁCTICA OBLIGATORIA DE APLICACIONES WEB (2026-2027)
 Grado en Ingeniería del Software · Universidad Complutense de Madrid
===============================================================================

Autores: Carlos Vizcaino Rigol y Gabriel Fuertes González
Grupo:   34 (entrega g34_PO.zip)

Aplicación web de gestión de un centro de formación. Los alumnos se registran,
consultan el catálogo de cursos, los docentes y las aulas, y se matriculan.
El administrador gestiona los cursos (alta, edición y borrado), consulta los
usuarios y gestiona todas las matrículas.

Tecnologías:
  - Frontend: HTML, CSS (Bootstrap 5) y JavaScript, con Fetch y JSON.
  - Backend:  Node.js + Express 4 (API REST) con sesiones en el servidor
              (express-session).
  - Base de datos: MariaDB (XAMPP), librería "mariadb" de Node.

Express sirve también el frontend, así que la web y la API están en la misma
dirección: http://localhost:3000


-------------------------------------------------------------------------------
 1. REQUISITOS
-------------------------------------------------------------------------------

  - Node.js 20.12 o posterior (el servidor lee él mismo el archivo .env;
    con Node 20.6 a 20.11 hay que arrancar con "npm start").
    Comprobar con:  node -v
  - XAMPP con MySQL/MariaDB arrancado (y Apache para usar phpMyAdmin).
  - Un navegador actual (Chrome, Firefox o Edge).


-------------------------------------------------------------------------------
 2. INSTALACIÓN Y PUESTA EN MARCHA
-------------------------------------------------------------------------------

Paso 1. Arrancar la base de datos
  Abrir el panel de XAMPP y pulsar "Start" en MySQL y en Apache.
  (Si MySQL no arranca, ver el apartado 6.)

Paso 2. Crear la base de datos con los scripts oficiales
  Los scripts están en server/data/ y se importan EN ESTE ORDEN:
    1) aw_practica.sql   (crea la base de datos aw_practica y las tablas)
    2) aw_datos.sql      (carga los datos iniciales)
  La tabla de sesiones (sessions) la crea el servidor al arrancar si no
  existe; el script server/data/aw_sesiones.sql es opcional.

  Con phpMyAdmin (http://localhost/phpmyadmin):
    - Pestaña "Importar" > elegir server/data/aw_practica.sql > "Importar".
    - Seleccionar la base de datos aw_practica a la izquierda.
    - Pestaña "Importar" > elegir server/data/aw_datos.sql > "Importar".

  O desde la terminal (carpeta de XAMPP: C:\xampp\mysql\bin):
    mysql -u root < ruta\a\server\data\aw_practica.sql
    mysql -u root aw_practica < ruta\a\server\data\aw_datos.sql

  Si la base de datos aw_practica ya existía, borrarla antes para empezar
  limpio (aw_practica.sql no borra nada):
    DROP DATABASE aw_practica;

Paso 3. Revisar el archivo de configuración server/.env
  El archivo .env ya viene incluido en la entrega, con los valores de una
  instalación de XAMPP por defecto:
    DB_HOST=localhost
    DB_USER=root
    DB_PASS=                     (vacío con la instalación por defecto de XAMPP)
    DB_NAME=aw_practica
    SESSION_SECRET=...           (cualquier texto largo; firma las cookies)

  Si vuestro usuario root de MariaDB tiene contraseña, ponerla en DB_PASS.
  SESSION_SECRET es obligatorio: sin él el servidor no puede crear sesiones.

Paso 4. Instalar las dependencias
  Desde la carpeta server/:
    npm install

Paso 5. (Opcional) Comprobar la conexión con la base de datos
    npm run prueba-db
  Tiene que mostrar el número de filas de cada tabla y
  "Conexión con MariaDB correcta."

Paso 6. Arrancar el servidor
  Desde la carpeta server/, cualquiera de las dos formas:
    node app.js
    npm start
  Aparece "Servidor escuchando en http://localhost:3000".
  (Durante el desarrollo se puede usar "npm run dev", que reinicia el
  servidor al guardar cambios.)

Paso 7. Abrir la web
  En el navegador: http://localhost:3000
  Importante: abrir siempre esa dirección (la sirve Express). No abrir los
  HTML directamente ni con Live Server, porque entonces no funciona la API
  ni la sesión.


-------------------------------------------------------------------------------
 3. USUARIOS DE PRUEBA
-------------------------------------------------------------------------------

Todos los usuarios de aw_datos.sql tienen la contraseña:  Aula2026!

  Administradores:
    laura.mendez@cforma.test
    carlos.ortega@cforma.test

  Alumnos (hay 12; algunos de ellos):
    daniel.ruiz@cforma.test
    lucia.torres@cforma.test
    sergio.martin@cforma.test
    nuria.morales@cforma.test

También se puede crear un alumno nuevo desde "Registrarse".

Nota: las contraseñas se guardan en texto claro porque el script oficial
lo permite como excepción docente. En una aplicación real se guardaría un
hash (bcrypt o Argon2). La API nunca devuelve la contraseña.


-------------------------------------------------------------------------------
 4. QUÉ SE PUEDE HACER
-------------------------------------------------------------------------------

Sin sesión:
  - Inicio, registro (solo alumnos), inicio de sesión y accesibilidad.

Alumno:
  - Catálogo de cursos y detalle de cada curso (con plazas libres).
  - Matricularse en un curso activo con plazas libres.
  - Mis matrículas: ver las activas y las canceladas, cancelar una activa
    y volver a matricularse en una cancelada (reactivación).
  - Consultar docentes (con sus cursos) y aulas.

Administrador:
  - Panel de administración con un resumen (matrículas, usuarios, cursos).
  - Gestión de cursos: alta, edición y baja lógica (un curso nunca se borra
    de la base de datos: "Dar de baja" lo pone inactivo y deja de admitir
    matrículas; se puede volver a activar desde Editar).
  - Consulta de usuarios (sin contraseñas).
  - Gestión de matrículas: ver todas, filtrar por estado, cancelar y
    reactivar.
  - Consultar docentes y aulas.

Todas las reglas (sesión, rol, plazas, curso activo, una matrícula por
alumno y curso) se comprueban en el servidor, no solo en la interfaz.


-------------------------------------------------------------------------------
 5. ESTRUCTURA DEL PROYECTO
-------------------------------------------------------------------------------

  AW-web/
  ├── README.txt               este archivo
  ├── Manual.pdf               manual de usuario
  ├── client/                  frontend (lo sirve Express)
  │   ├── index.html           página de inicio
  │   ├── pages/               resto de páginas HTML
  │   ├── css/stylesheet.css   estilos propios (además de Bootstrap)
  │   ├── js/                  un archivo JS por página + utilidades comunes
  │   │                        (utils.js, sesion.js, navbar.js, preferencias.js)
  │   └── img/                 logo, iconos y fotos de cursos y docentes
  └── server/                  backend
      ├── app.js               punto de entrada: Express, sesión, rutas
      ├── package.json         dependencias y scripts (start, dev, prueba-db)
      ├── .env                 configuración de la base de datos (incluido)
      ├── .env.example         plantilla del .env con los valores por defecto
      ├── prueba-db.js         comprueba la conexión con MariaDB
      ├── config/env.js        carga server/.env al arrancar
      ├── config/db.js         pool de conexiones a MariaDB
      ├── config/almacen-sesiones.js  guarda las sesiones en la tabla sessions
      ├── middlewares/auth.js  requiereLogin, requiereAdmin, requiereAlumno
      ├── routes/              qué URL y método atiende cada función
      ├── controllers/         validan la petición y responden en JSON
      ├── models/              consultas SQL parametrizadas
      └── data/                aw_practica.sql, aw_datos.sql y aw_sesiones.sql

Cada petición sigue el recorrido: ruta > middleware de permisos >
controlador (valida) > modelo (SQL) > respuesta JSON.


-------------------------------------------------------------------------------
 6. API REST
-------------------------------------------------------------------------------

  Método  Ruta                        Acceso            Qué hace
  ------  --------------------------  ----------------  -----------------------
  POST    /api/auth/registro          público           registro de alumno
  POST    /api/auth/login             público           inicio de sesión
  POST    /api/auth/logout            con sesión        cierre de sesión
  GET     /api/auth/sesion            público           usuario de la sesión
                                                        (o null)
  GET     /api/cursos                 con sesión        catálogo
  GET     /api/cursos/:id             con sesión        detalle y plazas
  POST    /api/cursos                 admin             alta de curso
  PUT     /api/cursos/:id             admin             modificación
  DELETE  /api/cursos/:id             admin             baja lógica: estado
                                                        'inactivo' (409 si ya
                                                        estaba de baja)
  GET     /api/docentes(/:id)         con sesión        docentes y sus cursos
  GET     /api/aulas(/:id)            con sesión        aulas
  GET     /api/usuarios               admin             usuarios (sin password)
  GET     /api/matriculas             admin             todas las matrículas
                                                        filtro opcional
                                                        ?estado=activa o
                                                        ?estado=cancelada
  GET     /api/matriculas/mias        con sesión        matrículas del alumno
  POST    /api/matriculas             alumno            matricularse
                                                        (body: { id_curso })
  PATCH   /api/matriculas/:id         dueño o admin     body { estado }:
                                                        'cancelada' cancela,
                                                        'activa' reactiva

Respuestas de error: { "error": "mensaje" } con 400 (datos no válidos),
401 (sin sesión), 403 (sin permiso), 404 (no existe), 409 (conflicto:
email repetido, sin plazas, ya matriculado...) o 500 (error interno).
Los formularios con errores devuelven además { "errores": { campo: mensaje } }.


-------------------------------------------------------------------------------
 7. PROBLEMAS FRECUENTES
-------------------------------------------------------------------------------

MySQL no arranca en XAMPP (puerto 3306 ocupado)
  Suele pasar si hay un MySQL 8 instalado aparte (servicio MySQL80).
  En PowerShell como administrador:
    Stop-Service MySQL80
    Set-Service MySQL80 -StartupType Manual
  y volver a pulsar "Start" en MySQL en el panel de XAMPP.

"npm run prueba-db" da "Error de base de datos", o la web muestra
"Se ha producido un error en el servidor"
  Comprobar que MySQL está arrancado, que se han importado los dos scripts y
  que los datos de server/.env (usuario, contraseña, nombre de la BD) son
  correctos. El detalle del error aparece en la terminal del servidor.

"node: bad option: --env-file"
  La versión de Node es anterior a la 20.6. Instalar una versión LTS actual.

Error "secret option required for sessions" o aviso
"express-session deprecated req.secret"
  Falta SESSION_SECRET en server/.env, o no se encuentra el archivo .env.

El puerto 3000 ya está en uso
  Cerrar el otro programa que lo use (por ejemplo otra copia del servidor
  abierta en otra terminal).

Las sesiones abiertas se mantienen al reiniciar el servidor
  Es normal: se guardan en la tabla sessions de MariaDB y caducan solas a
  las 8 horas (o al cerrar sesión).
