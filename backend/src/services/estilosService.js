const Estilos = require('../models/estilos');
const Nomina = require('../models/Nomina');
const AppError = require('../utils/AppError');

async function crear(datos) {
    return Estilos.create(datos);
}

function escaparRegex(texto) {
    return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function listar(consulta) {
    const filtro = {};

    if (consulta.q) {
        const coincidencia = new RegExp(escaparRegex(consulta.q), 'i');
        filtro.$or = [
            { nombre: coincidencia },
            { codigo: coincidencia }
        ];
    }

    if (consulta.precioMin !== undefined || consulta.precioMax !== undefined) {
        filtro.precioPorPar = {};
        if (consulta.precioMin !== undefined) {
            filtro.precioPorPar.$gte = consulta.precioMin;
        }
        if (consulta.precioMax !== undefined) {
            filtro.precioPorPar.$lte = consulta.precioMax;
        }
    }

    const skip = (consulta.page - 1) * consulta.limit;
    const [estilos, totalRegistros] = await Promise.all([
        Estilos.find(filtro)
            .sort({ nombre: 1 })
            .skip(skip)
            .limit(consulta.limit),
        Estilos.countDocuments(filtro)
    ]);

    return {
        estilos: estilos,
        page: consulta.page,
        limit: consulta.limit,
        totalRegistros: totalRegistros,
        totalPaginas: Math.ceil(totalRegistros / consulta.limit)
    };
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
    const existe = await Estilos.exists({ _id: id });
    if (!existe) {
        throw new AppError('Estilo no encontrado', 404);
    }

    const estaEnNomina = await Nomina.exists({
        'tareas.estilo': id
    });
    if (estaEnNomina) {
        throw new AppError('No se puede eliminar el estilo porque está asociado a una nómina', 409);
    }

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
