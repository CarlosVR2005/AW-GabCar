// Microhito 3 - Comprobación del entorno backend con Node.js.
// De momento solo demuestra que Node ejecuta JavaScript desde la terminal.
// Más adelante este archivo será el punto de entrada del servidor Express.

const ahora = new Date().toLocaleString('es-ES');

console.log('AW-GabCar · backend Node.js preparado');
console.log(`Versión de Node: ${process.version}`);
console.log(`Ejecutado el: ${ahora}`);
