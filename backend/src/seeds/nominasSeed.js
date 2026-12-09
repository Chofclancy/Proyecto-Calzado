const mongoose = require('mongoose');
const Estilos = require('../models/estilos');
const Nomina = require('../models/Nomina');
const Usuario = require('../models/Usuario');
const ejecutarSeed = require('./ejecutarSeed');

const nominasSemilla = [
    {
        id: '670000000000000000000001',
        correo: 'pespuntador1@calzado.com',
        estado: 'cerrada',
        aperturaHaceDias: 18,
        cierreHaceDias: 16,
        tareas: [
            { codigoEstilo: 'SEED-EST-001', pares: 14, haceDias: 17 },
            { codigoEstilo: 'SEED-EST-006', pares: 9, haceDias: 16 }
        ]
    },
    {
        id: '670000000000000000000002',
        correo: 'pespuntador1@calzado.com',
        estado: 'abierta',
        aperturaHaceDias: 5,
        tareas: [
            { codigoEstilo: 'SEED-EST-002', pares: 8, haceDias: 4 },
            { codigoEstilo: 'SEED-EST-007', pares: 6, haceDias: 2 }
        ]
    },
    {
        id: '670000000000000000000003',
        correo: 'pespuntador2@calzado.com',
        estado: 'cerrada',
        aperturaHaceDias: 20,
        cierreHaceDias: 18,
        tareas: [
            { codigoEstilo: 'SEED-EST-003', pares: 12, haceDias: 19 },
            { codigoEstilo: 'SEED-EST-004', pares: 11, haceDias: 18 }
        ]
    },
    {
        id: '670000000000000000000004',
        correo: 'pespuntador2@calzado.com',
        estado: 'abierta',
        aperturaHaceDias: 4,
        tareas: [
            { codigoEstilo: 'SEED-EST-005', pares: 10, haceDias: 3 },
            { codigoEstilo: 'SEED-EST-008', pares: 7, haceDias: 1 }
        ]
    },
    {
        id: '670000000000000000000005',
        correo: 'pespuntador3@calzado.com',
        estado: 'cerrada',
        aperturaHaceDias: 22,
        cierreHaceDias: 20,
        tareas: [
            { codigoEstilo: 'SEED-EST-009', pares: 15, haceDias: 21 },
            { codigoEstilo: 'SEED-EST-010', pares: 13, haceDias: 20 }
        ]
    },
    {
        id: '670000000000000000000006',
        correo: 'pespuntador3@calzado.com',
        estado: 'abierta',
        aperturaHaceDias: 6,
        tareas: [
            { codigoEstilo: 'SEED-EST-001', pares: 5, haceDias: 5 },
            { codigoEstilo: 'SEED-EST-003', pares: 9, haceDias: 2 }
        ]
    }
];

function fechaHace(dias) {
    return new Date(Date.now() - dias * 24 * 60 * 60 * 1000);
}

async function sembrarNominas() {
    const [usuarios, estilos] = await Promise.all([
        Usuario.find({
            correo: { $in: nominasSemilla.map(nomina => nomina.correo) }
        }).select('_id correo'),
        Estilos.find({
            codigo: {
                $in: nominasSemilla.flatMap(nomina =>
                    nomina.tareas.map(tarea => tarea.codigoEstilo)
                )
            }
        }).select('_id codigo precioPorPar')
    ]);

    const usuariosPorCorreo = new Map(usuarios.map(usuario => [usuario.correo, usuario]));
    const estilosPorCodigo = new Map(estilos.map(estilo => [estilo.codigo, estilo]));

    for (const nomina of nominasSemilla) {
        const usuario = usuariosPorCorreo.get(nomina.correo);

        if (!usuario) {
            throw new Error(`No se encontró el usuario ${nomina.correo} para la nómina ${nomina.id}`);
        }

        const tareas = nomina.tareas.map(tarea => {
            const estilo = estilosPorCodigo.get(tarea.codigoEstilo);

            if (!estilo) {
                throw new Error(
                    `No se encontró el estilo ${tarea.codigoEstilo} para la nómina ${nomina.id}`
                );
            }

            return {
                estilo: estilo._id,
                fecha: fechaHace(tarea.haceDias),
                pares: tarea.pares,
                precioPorPar: estilo.precioPorPar,
                subtotal: tarea.pares * estilo.precioPorPar
            };
        });

        const datosNomina = {
            usuario: usuario._id,
            estado: nomina.estado,
            fechaApertura: fechaHace(nomina.aperturaHaceDias),
            fechaCierre: nomina.estado === 'cerrada'
                ? fechaHace(nomina.cierreHaceDias)
                : null,
            tareas,
            totalPares: tareas.reduce((total, tarea) => total + tarea.pares, 0),
            totalPagar: tareas.reduce((total, tarea) => total + tarea.subtotal, 0),
            notas: ''
        };

        await Nomina.findOneAndUpdate(
            { _id: new mongoose.Types.ObjectId(nomina.id) },
            { $set: datosNomina },
            { upsert: true, new: true, runValidators: true }
        );
    }

    console.log('Nóminas sembradas: ' + nominasSemilla.length);
}

if (require.main === module) {
    ejecutarSeed(sembrarNominas).catch(function (error) {
        console.error('Error en el seed de nóminas:', error);
        process.exitCode = 1;
    });
}

module.exports = sembrarNominas;
