const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const AppError = require('../utils/AppError');

async function registrar(datos) {
    const existe = await Usuario.findOne({ correo: datos.correo.toLowerCase() });
    if (existe) {
        throw new AppError('Ya existe una cuenta con ese correo', 409);
    }

    const hash = await bcrypt.hash(datos.password, 10);

    const usuario = await Usuario.create({
        nombre: datos.nombre,
        correo: datos.correo,
        password: hash
    });

    const respuesta = usuario.toObject();
    delete respuesta.password;
    return respuesta;
}

module.exports = {
    registrar: registrar
};