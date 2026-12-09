const ejecutarSeed = require('./ejecutarSeed');
const sembrarUsuarios = require('./usuariosSeed');
const sembrarEstilos = require('./estilosSeed');
const sembrarNotas = require('./notasSeed');
const sembrarNominas = require('./nominasSeed');

async function sembrarTodo() {
    const pasos = [
        ['1/4 Usuarios', sembrarUsuarios],
        ['2/4 Estilos', sembrarEstilos],
        ['3/4 Notas privadas', sembrarNotas],
        ['4/4 Nóminas', sembrarNominas]
    ];

    for (const [nombre, sembrar] of pasos) {
        console.log(`\n${nombre}`);
        await sembrar();
    }
}

if (require.main === module) {
    ejecutarSeed(sembrarTodo).catch(function (error) {
        console.error('Falló la secuencia de seeds:', error);
        process.exitCode = 1;
    });
}

module.exports = sembrarTodo;
