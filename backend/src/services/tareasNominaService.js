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

async function listar(usuarioId, nominaId, filtros = {}) {
    const nomina = await obtenerNomina(usuarioId, nominaId);

    await nomina.populate({
        path: 'tareas.estilo',
        select: 'codigo nombre precioPorPar'
    });

    const pagina = Math.max(parseInt(filtros.pagina, 10) || 1, 1);
    const limite = Math.min(Math.max(parseInt(filtros.limite, 10) || 10, 1), 100);

    let tareas = nomina.tareas;

    if (filtros.estilo) {
        tareas = tareas.filter(tarea =>
            String(tarea.estilo?._id || tarea.estilo) === filtros.estilo
        );
    }

    if (filtros.fechaDesde || filtros.fechaHasta) {
        let desde;
        let hasta;

        if (filtros.fechaDesde) {
            desde = new Date(filtros.fechaDesde);

            if (isNaN(desde.getTime())) {
                throw new AppError('La fecha inicial no es válida', 400);
            }
        }

        if (filtros.fechaHasta) {
            hasta = new Date(filtros.fechaHasta);

            if (isNaN(hasta.getTime())) {
                throw new AppError('La fecha final no es válida', 400);
            }

            hasta.setHours(23, 59, 59, 999);
        }

        if (desde && hasta && desde > hasta) {
            throw new AppError('El rango de fechas no es válido', 400);
        }

        tareas = tareas.filter(tarea => {
            const fecha = new Date(tarea.fecha);

            return (!desde || fecha >= desde) &&
                   (!hasta || fecha <= hasta);
        });
    }

    tareas = tareas.sort((a, b) =>
        new Date(b.fecha) - new Date(a.fecha)
    );

    const total = tareas.length;

    const tareasPaginadas = tareas.slice(
        (pagina - 1) * limite,
        pagina * limite
    );

    return {
        tareas: tareasPaginadas,
        total,
        pagina,
        limite,
        totalPaginas: Math.ceil(total / limite)
    };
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