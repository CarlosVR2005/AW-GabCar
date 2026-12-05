-- ================================================================
-- APLICACIONES WEB 2026-2027 · PRACTICA OBLIGATORIA · GRUPO 34
-- Tabla de sesiones (añadida a petición del profesor en la defensa)
-- ================================================================
-- Guarda las sesiones de express-session en MariaDB en lugar de en la
-- memoria del servidor. El servidor la crea solo al arrancar si no
-- existe (config/almacen-sesiones.js); este script es opcional y sirve
-- para crearla a mano o para consultarla.
-- Ejecutar DESPUES de aw_practica.sql.
-- ================================================================

USE aw_practica;

CREATE TABLE IF NOT EXISTS sessions (
    session_id  VARCHAR(128) NOT NULL,      -- identificador de la sesión (el de la cookie aw.sid)
    expires     INT UNSIGNED NOT NULL,      -- caducidad en segundos desde 1970 (timestamp Unix)
    data        MEDIUMTEXT NOT NULL,        -- datos de la sesión en JSON (usuario: id, nombre, rol)
    CONSTRAINT pk_sessions PRIMARY KEY (session_id),
    INDEX idx_sessions_expires (expires)
) ENGINE=InnoDB;

-- Consulta útil en phpMyAdmin: sesiones abiertas y cuándo caducan
-- SELECT session_id, FROM_UNIXTIME(expires) AS caduca, data FROM sessions;
