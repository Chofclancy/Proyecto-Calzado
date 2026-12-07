const Estilos = require('../models/estilos');
const NotaEstilo = require('../models/notas');
const AppError = require('../utils/AppError');

async function listarPorEstiloYUsuario(estiloId, usuarioId) {
    return NotaEstilo.find({ estilo: estiloId, usuario: usuarioId });
}

async function crear(estiloId, usuarioId, datos) {
    const estilo = await Estilos.findById(estiloId);
    if (!estilo) {
        throw new AppError('Estilo no encontrado', 404);
    }

    return NotaEstilo.create({
        texto: datos.texto,
        estilo: estilo._id,
        usuario: usuarioId
    });
}

async function obtenerNotaPropia(id, usuarioId) {
    const nota = await NotaEstilo.findById(id);
    if (!nota) {
        throw new AppError('Nota no encontrada', 404);
    }
    if (nota.usuario.toString() !== usuarioId) {
        throw new AppError('No tienes permiso para modificar esta nota', 403);
    }
    return nota;
}

async function actualizar(id, usuarioId, datos) {
    const nota = await obtenerNotaPropia(id, usuarioId);
    nota.texto = datos.texto;
    await nota.save();
    return nota;
}

async function eliminar(id, usuarioId) {
    const nota = await obtenerNotaPropia(id, usuarioId);
    await nota.deleteOne();
    return nota;
}

module.exports = {
    listarPorEstiloYUsuario: listarPorEstiloYUsuario,
    crear: crear,
    actualizar: actualizar,
    eliminar: eliminar
};
