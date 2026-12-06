const Estilos = require('../models/estilos');
const AppError = require('../utils/AppError');

async function crear(datos) {
    return Estilos.create(datos);
}

async function listar() {
    return Estilos.find().sort({ nombre: 1 });
}

async function obtenerPorId(id) {
    const estilo = await Estilos.findById(id);
    if (!estilo) {
        throw new AppError('Estilo no encontrado', 404);
    }
    return estilo;
}

async function actualizar(id, datos) {
    const estilo = await Estilos.findByIdAndUpdate(id, datos, {
        new: true,
        runValidators: true
    });
    if (!estilo) {
        throw new AppError('Estilo no encontrado', 404);
    }
    return estilo;
}

async function eliminar(id) {
    const estilo = await Estilos.findByIdAndDelete(id);
    if (!estilo) {
        throw new AppError('Estilo no encontrado', 404);
    }
    return estilo;
}

module.exports = {
    crear: crear,
    listar: listar,
    obtenerPorId: obtenerPorId,
    actualizar: actualizar,
    eliminar: eliminar
};
