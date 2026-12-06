const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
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

async function login(datos) {
    const usuario = await Usuario.findOne({ correo: datos.correo.toLowerCase() }).select('+password');
    if (!usuario) {
        throw new AppError('Correo o contraseña incorrectos', 401);
    }

    const coincide = await bcrypt.compare(datos.password, usuario.password);
    if (!coincide) {
        throw new AppError('Correo o contraseña incorrectos', 401);
    }

        const token = jwt.sign({ id: usuario._id, rol: usuario.rol }, process.env.JWT_SECRET, { expiresIn: '1d' });
    const respuesta = usuario.toObject();
    delete respuesta.password;
    return { token: token, usuario: respuesta };
}

async function obtenerPorId(id) {
    const usuario = await Usuario.findById(id);
    if (!usuario) {
        throw new AppError('Usuario no encontrado', 404);
    }
    return usuario;
}

module.exports = {
    registrar: registrar,
    login: login,
    obtenerPorId: obtenerPorId
};