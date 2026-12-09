const mongoose = require('mongoose');
const NotaEstilo = require('../models/notas');
const Estilos = require('../models/estilos');
const Usuario = require('../models/Usuario');
const ejecutarSeed = require('./ejecutarSeed');

const notasSemilla = [
    {
        id: '680000000000000000000001',
        correo: 'pespuntador1@calzado.com',
        codigoEstilo: 'SEED-EST-001',
        texto: 'Reforzar la costura del talón antes de cerrar el forro.'
    },
    {
        id: '680000000000000000000002',
        correo: 'pespuntador1@calzado.com',
        codigoEstilo: 'SEED-EST-007',
        texto: 'Usar hilo grueso y revisar dos veces la unión de la suela.'
    },
    {
        id: '680000000000000000000003',
        correo: 'pespuntador2@calzado.com',
        codigoEstilo: 'SEED-EST-002',
        texto: 'Mantener la misma tensión en ambas botas para que las puntadas queden parejas.'
    },
    {
        id: '680000000000000000000004',
        correo: 'pespuntador2@calzado.com',
        codigoEstilo: 'SEED-EST-004',
        texto: 'Alinear las tiras antes de rematar la costura frontal.'
    },
    {
        id: '680000000000000000000005',
        correo: 'pespuntador3@calzado.com',
        codigoEstilo: 'SEED-EST-005',
        texto: 'Cuidar la simetría de las costuras laterales en cada par.'
    },
    {
        id: '680000000000000000000006',
        correo: 'pespuntador3@calzado.com',
        codigoEstilo: 'SEED-EST-010',
        texto: 'Dejar margen uniforme alrededor del borde para el acabado artesanal.'
    }
];

async function sembrarNotas() {
    const [usuarios, estilos] = await Promise.all([
        Usuario.find({
            correo: { $in: notasSemilla.map(nota => nota.correo) }
        }).select('_id correo'),
        Estilos.find({
            codigo: { $in: notasSemilla.map(nota => nota.codigoEstilo) }
        }).select('_id codigo')
    ]);

    const usuariosPorCorreo = new Map(usuarios.map(usuario => [usuario.correo, usuario]));
    const estilosPorCodigo = new Map(estilos.map(estilo => [estilo.codigo, estilo]));

    for (const nota of notasSemilla) {
        const usuario = usuariosPorCorreo.get(nota.correo);
        const estilo = estilosPorCodigo.get(nota.codigoEstilo);

        if (!usuario || !estilo) {
            throw new Error(
                `No se encontraron las referencias de usuario o estilo para la nota ${nota.id}`
            );
        }

        await NotaEstilo.findOneAndUpdate(
            { _id: new mongoose.Types.ObjectId(nota.id) },
            {
                $set: {
                    texto: nota.texto,
                    usuario: usuario._id,
                    estilo: estilo._id
                }
            },
            { upsert: true, new: true, runValidators: true }
        );
    }

    console.log('Notas privadas sembradas: ' + notasSemilla.length);
}

if (require.main === module) {
    ejecutarSeed(sembrarNotas).catch(function (error) {
        console.error('Error en el seed de notas:', error);
        process.exitCode = 1;
    });
}

module.exports = sembrarNotas;
