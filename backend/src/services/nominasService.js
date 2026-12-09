const Nomina = require('../models/Nomina');
const Estilos = require('../models/estilos');
const AppError = require('../utils/AppError');

async function abrir(usuarioId) {
    const nominaAbierta = await Nomina.findOne({
        usuario: usuarioId,
        estado: 'abierta'
    });

    if (nominaAbierta) {
        throw new AppError('Ya tienes una nómina abierta', 409);
    }

    return Nomina.create({
        usuario: usuarioId,
        estado: 'abierta',
        fechaApertura: new Date()
    });
}

async function listar(usuarioId, filtros = {}) {
    const pagina = Math.max(parseInt(filtros.pagina, 10) || 1, 1);
    const limite = Math.min(Math.max(parseInt(filtros.limite, 10) || 10, 1), 100);

    const consulta = { usuario: usuarioId };

    if (filtros.estilo?.trim()) {
        const termino = filtros.estilo.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const estilos = await Estilos.find({
            $or: [
                { nombre: new RegExp(termino, 'i') },
                { codigo: new RegExp(termino, 'i') }
            ]
        }).select('_id');

        consulta['tareas.estilo'] = {
            $in: estilos.map(estilo => estilo._id)
        };
    }

    if (filtros.estado) {
        if (!['abierta', 'cerrada'].includes(filtros.estado)) {
            throw new AppError('El estado de la nómina no es válido', 400);
        }

        consulta.estado = filtros.estado;
    }

    if (filtros.fechaDesde || filtros.fechaHasta) {
        consulta.fechaApertura = {};

        if (filtros.fechaDesde) {
            const desde = new Date(filtros.fechaDesde);

            if (isNaN(desde.getTime())) {
                throw new AppError('La fecha inicial no es válida', 400);
            }

            consulta.fechaApertura.$gte = desde;
        }

        if (filtros.fechaHasta) {
            const hasta = new Date(filtros.fechaHasta);

            if (isNaN(hasta.getTime())) {
                throw new AppError('La fecha final no es válida', 400);
            }

            hasta.setHours(23, 59, 59, 999);
            consulta.fechaApertura.$lte = hasta;
        }

        if (
            consulta.fechaApertura.$gte &&
            consulta.fechaApertura.$lte &&
            consulta.fechaApertura.$gte > consulta.fechaApertura.$lte
        ) {
            throw new AppError('El rango de fechas no es válido', 400);
        }
    }

    const [nominas, total] = await Promise.all([
        Nomina.find(consulta)
            .sort({ fechaApertura: -1 })
            .skip((pagina - 1) * limite)
            .limit(limite),
        Nomina.countDocuments(consulta)
    ]);

    return {
        nominas,
        total,
        pagina,
        limite,
        totalPaginas: Math.ceil(total / limite)
    };
}

async function obtenerPorId(usuarioId, nominaId) {
    const nomina = await Nomina.findOne({
        _id: nominaId,
        usuario: usuarioId
    }).populate({
        path: 'tareas.estilo',
        select: 'codigo nombre precioPorPar'
    });

    if (!nomina) {
        throw new AppError('Nómina no encontrada', 404);
    }

    const porDia = {};

    nomina.tareas.forEach(tarea => {
        const fecha = tarea.fecha.toISOString().split('T')[0];

        if (!porDia[fecha]) {
            porDia[fecha] = {
                fecha,
                pares: 0,
                subtotal: 0
            };
        }

        porDia[fecha].pares += tarea.pares;
        porDia[fecha].subtotal += tarea.subtotal;
    });

    return {
        id: nomina._id,
        estado: nomina.estado,
        fechaApertura: nomina.fechaApertura,
        fechaCierre: nomina.fechaCierre,
        tareas: nomina.tareas,
        porDia: Object.values(porDia),
        totalPares: nomina.tareas.reduce((total, tarea) => total + tarea.pares, 0),
        totalPagar: nomina.tareas.reduce((total, tarea) => total + tarea.subtotal, 0),
        notas: nomina.notas
    };
}

async function cerrar(usuarioId, nominaId) {
    const nomina = await Nomina.findOne({
        _id: nominaId,
        usuario: usuarioId
    });

    if (!nomina) {
        throw new AppError('Nómina no encontrada', 404);
    }

    if (nomina.estado === 'cerrada') {
        throw new AppError('La nómina ya está cerrada', 409);
    }

    if (nomina.tareas.length === 0) {
        throw new AppError('No puedes cerrar una nómina sin tareas', 400);
    }

    const totalPares = nomina.tareas.reduce(
        (total, tarea) => total + tarea.pares,
        0
    );

    const totalPagar = nomina.tareas.reduce(
        (total, tarea) => total + tarea.subtotal,
        0
    );

    nomina.totalPares = totalPares;
    nomina.totalPagar = totalPagar;
    nomina.estado = 'cerrada';
    nomina.fechaCierre = new Date();

    await nomina.save();
    return nomina;
}

module.exports = {abrir, listar, obtenerPorId, cerrar};