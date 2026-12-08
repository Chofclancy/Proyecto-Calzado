const mongoose = require('mongoose');
const Nomina = require('../models/Nomina');
const Estilos = require('../models/estilos');
const AppError = require('../utils/AppError');

async function obtenerNomina(usuarioId, nominaId, requiereAbierta = false) {
    if (!mongoose.isValidObjectId(nominaId)) {
        throw new AppError('El identificador de la nómina no es válido', 400);
    }

    const nomina = await Nomina.findOne({
        _id: nominaId,
        usuario: usuarioId
    });

    if (!nomina) {
        throw new AppError('Nómina no encontrada', 404);
    }

    if (requiereAbierta && nomina.estado !== 'abierta') {
        throw new AppError('No puedes modificar tareas de una nómina cerrada', 409);
    }
    return nomina;
}

async function listar(usuarioId, nominaId) {
    const nomina = await obtenerNomina(usuarioId, nominaId);
    await nomina.populate({
        path: 'tareas.estilo',
        select: 'codigo nombre precioPorPar'
    });
    return nomina.tareas;
}

async function registrar(usuarioId, nominaId, datos) {
    const nomina = await obtenerNomina(usuarioId, nominaId, true);
    const estilo = await Estilos.findById(datos.estilo);

    if (!estilo) {
        throw new AppError('El estilo seleccionado no existe', 404);
    }

    const precio = estilo.precioPorPar;
    nomina.tareas.push({
        estilo: estilo._id,
        fecha: datos.fecha || new Date(),
        pares: datos.pares,
        precioPorPar: precio,
        subtotal: datos.pares * precio
    });

    await nomina.save();
    const tarea = nomina.tareas[nomina.tareas.length - 1];
    await nomina.populate({
        path: 'tareas.estilo',
        select: 'codigo nombre precioPorPar'
    });
    return tarea;
}

async function actualizar(usuarioId, nominaId, tareaId, datos) {
    const nomina = await obtenerNomina(usuarioId, nominaId, true);
    const tarea = nomina.tareas.id(tareaId);

    if (!tarea) {
        throw new AppError('Tarea no encontrada', 404);
    }

    if (datos.estilo) {
        const estilo = await Estilos.findById(datos.estilo);

        if (!estilo) {
            throw new AppError('El estilo seleccionado no existe', 404);
        }
        tarea.estilo = estilo._id;
        tarea.precioPorPar = estilo.precioPorPar;
    }

    if (datos.pares !== undefined) {
        tarea.pares = datos.pares;
    }

    if (datos.fecha !== undefined) {
        tarea.fecha = datos.fecha;
    }

    tarea.subtotal = tarea.pares * tarea.precioPorPar;
    await nomina.save();
    await nomina.populate({
        path: 'tareas.estilo',
        select: 'codigo nombre precioPorPar'
    });
    return tarea;
}

async function eliminar(usuarioId, nominaId, tareaId) {
    const nomina = await obtenerNomina(usuarioId, nominaId, true);
    const tarea = nomina.tareas.id(tareaId);

    if (!tarea) {
        throw new AppError('Tarea no encontrada', 404);
    }

    tarea.deleteOne();
    await nomina.save();
    return tarea;
}

module.exports = {listar, registrar, actualizar, eliminar};