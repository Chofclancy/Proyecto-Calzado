require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const conectarDB = require('../config/db');
const Usuario = require('../models/Usuario');

const usuariosSemilla = [
    { nombre: 'Dueño Calzado', correo: 'dueno@calzado.com', rol: 'dueño' },
    { nombre: 'Supervisor Calzado', correo: 'supervisor@calzado.com', rol: 'supervisor' },
    { nombre: 'Pespuntador Uno', correo: 'pespuntador1@calzado.com', rol: 'pespuntador' },
    { nombre: 'Pespuntador Dos', correo: 'pespuntador2@calzado.com', rol: 'pespuntador' },
    { nombre: 'Pespuntador Tres', correo: 'pespuntador3@calzado.com', rol: 'pespuntador' }
];

async function sembrarUsuarios() {
    const hash = await bcrypt.hash('123456', 10);

    const correos = usuariosSemilla.map(function (usuario) {
        return usuario.correo;
    });

    await Usuario.deleteMany({ correo: { $in: correos } });

    const documentos = usuariosSemilla.map(function (usuario) {
        return {
            nombre: usuario.nombre,
            correo: usuario.correo,
            password: hash,
            rol: usuario.rol
        };
    });

    await Usuario.insertMany(documentos);
    console.log('Usuarios sembrados: ' + documentos.length);
}

async function ejecutarSolo() {
    try {
        await conectarDB();
        await sembrarUsuarios();
    } catch (error) {
        console.log('Error en el seed de usuarios: ' + error.message);
    }
    await mongoose.disconnect();
}

if (require.main === module) {
    ejecutarSolo();
}

module.exports = sembrarUsuarios;