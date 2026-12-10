const Estilos = require('../models/estilos');
const ejecutarSeed = require('./ejecutarSeed');

const servidor = (process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3000}`)
    .replace(/\/$/, '');

const estilosSemilla = [
    { codigo: 'SEED-EST-001', nombre: 'Oxford clásico', precioPorPar: 24, imagen: '1796872891054-176209013.jpeg' },
    { codigo: 'SEED-EST-002', nombre: 'Bota urbana', precioPorPar: 31, imagen: '1796872891061-161458289.jpeg' },
    { codigo: 'SEED-EST-003', nombre: 'Mocasín casual', precioPorPar: 22.5, imagen: '1796872891083-22329927.jpeg' },
    { codigo: 'SEED-EST-004', nombre: 'Sandalia trenzada', precioPorPar: 18, imagen: '1796872891086-298433468.jpeg' },
    { codigo: 'SEED-EST-005', nombre: 'Tenis escolar', precioPorPar: 27, imagen: '1796872891054-176209013.jpeg' },
    { codigo: 'SEED-EST-006', nombre: 'Zapato de vestir', precioPorPar: 29, imagen: '1796872891061-161458289.jpeg' },
    { codigo: 'SEED-EST-007', nombre: 'Botín industrial', precioPorPar: 34.5, imagen: '1796872891083-22329927.jpeg' },
    { codigo: 'SEED-EST-008', nombre: 'Balerina ligera', precioPorPar: 19.5, imagen: '1796872891086-298433468.jpeg' },
    { codigo: 'SEED-EST-009', nombre: 'Pantufla acolchada', precioPorPar: 16, imagen: '1796872891054-176209013.jpeg' },
    { codigo: 'SEED-EST-010', nombre: 'Huarache artesanal', precioPorPar: 21, imagen: '1796872891061-161458289.jpeg' },
    { codigo: 'SEED-EST-011', nombre: 'Mocasín flexible', precioPorPar: 25, imagen: '1796872891083-22329927.jpeg' },
    { codigo: 'SEED-EST-012', nombre: 'Sandalia deportiva', precioPorPar: 20, imagen: '1796872891086-298433468.jpeg' },
    { codigo: 'SEED-EST-013', nombre: 'Bota de montaña', precioPorPar: 38, imagen: '1796872891054-176209013.jpeg' },
    { codigo: 'SEED-EST-014', nombre: 'Zapato escolar con velcro', precioPorPar: 23.5, imagen: '1796872891061-161458289.jpeg' },
    { codigo: 'SEED-EST-015', nombre: 'Zapatilla urbana', precioPorPar: 28, imagen: '1796872891083-22329927.jpeg' }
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
