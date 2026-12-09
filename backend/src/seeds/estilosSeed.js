const Estilos = require('../models/estilos');
const ejecutarSeed = require('./ejecutarSeed');

const servidor = (process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3000}`)
    .replace(/\/$/, '');

const estilosSemilla = [
    { codigo: 'SEED-EST-001', nombre: 'Oxford clásico', precioPorPar: 24, imagen: '1796791848106-356747769.png' },
    { codigo: 'SEED-EST-002', nombre: 'Bota urbana', precioPorPar: 31, imagen: '1796791848110-973758897.png' },
    { codigo: 'SEED-EST-003', nombre: 'Mocasín casual', precioPorPar: 22.5, imagen: '1796791848114-109370914.png' },
    { codigo: 'SEED-EST-004', nombre: 'Sandalia trenzada', precioPorPar: 18, imagen: '1796791848115-359261122.png' },
    { codigo: 'SEED-EST-005', nombre: 'Tenis escolar', precioPorPar: 27, imagen: '1796791848115-903911430.png' },
    { codigo: 'SEED-EST-006', nombre: 'Zapato de vestir', precioPorPar: 29, imagen: '1796791848106-356747769.png' },
    { codigo: 'SEED-EST-007', nombre: 'Botín industrial', precioPorPar: 34.5, imagen: '1796791848110-973758897.png' },
    { codigo: 'SEED-EST-008', nombre: 'Balerina ligera', precioPorPar: 19.5, imagen: '1796791848114-109370914.png' },
    { codigo: 'SEED-EST-009', nombre: 'Pantufla acolchada', precioPorPar: 16, imagen: '1796791848115-359261122.png' },
    { codigo: 'SEED-EST-010', nombre: 'Huarache artesanal', precioPorPar: 21, imagen: '1796791848115-903911430.png' }
];

async function sembrarEstilos() {
    await Promise.all(estilosSemilla.map(function (estilo) {
        return Estilos.findOneAndUpdate(
            { codigo: estilo.codigo },
            {
                $set: {
                    nombre: estilo.nombre,
                    precioPorPar: estilo.precioPorPar,
                    fotoPrincipal: `${servidor}/uploads/estilos/${estilo.imagen}`,
                    imagenes: []
                }
            },
            { upsert: true, new: true, runValidators: true }
        );
    }));

    console.log('Estilos sembrados: ' + estilosSemilla.length);
}

if (require.main === module) {
    ejecutarSeed(sembrarEstilos).catch(function (error) {
        console.error('Error en el seed de estilos:', error);
        process.exitCode = 1;
    });
}

module.exports = sembrarEstilos;
