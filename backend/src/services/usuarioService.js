const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const AppError = require('../utils/AppError');
const Nomina = require('../models/Nomina');

async function crear(datos) {
    const existe = await Usuario.findOne({ correo: datos.correo.toLowerCase() });
    if (existe) {
        throw new AppError('Ya existe una cuenta con ese correo', 409);
    }

    const hash = await bcrypt.hash(datos.password, 10);

    const usuario = await Usuario.create({
        nombre: datos.nombre,
        correo: datos.correo,
        password: hash,
        rol: datos.rol
    });

    const respuesta = usuario.toObject();
    delete respuesta.password;
    return respuesta;
}

async function registrar(datos) {
    return crear({
        nombre: datos.nombre,
        correo: datos.correo,
        password: datos.password,
        rol: 'pespuntador'
    });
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

async function listar() {
    return Usuario.find().sort({ nombre: 1 });
}

async function obtenerPorId(id) {
    const usuario = await Usuario.findById(id);
    if (!usuario) {
        throw new AppError('Usuario no encontrado', 404);
    }
    return usuario;
}

async function actualizar(id, datos) {
    const cambios = {};

    if (datos.nombre) {
        cambios.nombre = datos.nombre;
    }
    if (datos.correo) {
        cambios.correo = datos.correo.toLowerCase();
    }
    if (datos.password) {
        cambios.password = await bcrypt.hash(datos.password, 10);
    }

    const usuario = await Usuario.findByIdAndUpdate(id, cambios, { new: true, runValidators: true });
    if (!usuario) {
        throw new AppError('Usuario no encontrado', 404);
    }
    return usuario;
}

async function cambiarRol(id, rol, idSolicitante) {
    if (id === idSolicitante) {
        throw new AppError('No puedes cambiar tu propio rol', 409);
    }

    const usuario = await Usuario.findByIdAndUpdate(id, { rol: rol }, { new: true, runValidators: true });
    if (!usuario) {
        throw new AppError('Usuario no encontrado', 404);
    }
    return usuario;
}

async function eliminar(id, idSolicitante) {
    if (id === idSolicitante) {
        throw new AppError('No puedes eliminar tu propia cuenta', 409);
    }

    const tieneNominas = await Nomina.exists({ usuario: id });
    if (tieneNominas) {
        throw new AppError('No se puede eliminar el usuario porque tiene nóminas registradas', 409);
    }

    const usuario = await Usuario.findByIdAndDelete(id);
    if (!usuario) {
        throw new AppError('Usuario no encontrado', 404);
    }
}

module.exports = {
    registrar: registrar,
    crear: crear,
    login: login,
    listar: listar,
    obtenerPorId: obtenerPorId,
    actualizar: actualizar,
    cambiarRol: cambiarRol,
    eliminar: eliminar
};