const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const ejecutarSeed = require('./ejecutarSeed');

const usuariosSemilla = [
    { nombre: 'Dueño Calzado', correo: 'dueno@calzado.com', rol: 'dueño' },
    { nombre: 'Supervisor Calzado', correo: 'supervisor@calzado.com', rol: 'supervisor' },
    { nombre: 'Pespuntador Uno', correo: 'pespuntador1@calzado.com', rol: 'pespuntador' },
    { nombre: 'Pespuntador Dos', correo: 'pespuntador2@calzado.com', rol: 'pespuntador' },
    { nombre: 'Pespuntador Tres', correo: 'pespuntador3@calzado.com', rol: 'pespuntador' }
];

async function sembrarUsuarios() {
    const hash = await bcrypt.hash('123456', 10);

    await Promise.all(usuariosSemilla.map(function (usuario) {
        return Usuario.findOneAndUpdate(
            { correo: usuario.correo },
            {
                $set: {
                    nombre: usuario.nombre,
                    password: hash,
                    rol: usuario.rol
                }
            },
            { upsert: true, new: true, runValidators: true }
        );
    }));

    console.log('Usuarios sembrados: ' + usuariosSemilla.length);
}

if (require.main === module) {
    ejecutarSeed(sembrarUsuarios).catch(function (error) {
        console.error('Error en el seed de usuarios:', error);
        process.exitCode = 1;
    });
}

module.exports = sembrarUsuarios;