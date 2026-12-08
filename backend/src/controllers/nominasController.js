const nominasService = require('../services/nominasService');

async function abrir(req, res) {
    const nomina = await nominasService.abrir(req.usuarioId);

    res.status(201).json({
        ok: true,
        mensaje: 'Nómina abierta correctamente',
        nomina
    });
}

async function listar(req, res) {
    const resultado = await nominasService.listar(
        req.usuarioId,
        req.query
    );

    res.status(200).json({
        ok: true,
        ...resultado
    });
}

async function obtenerPorId(req, res) {
    const nomina = await nominasService.obtenerPorId(
        req.usuarioId,
        req.params.id
    );

    res.status(200).json({
        ok: true,
        nomina
    });
}

async function cerrar(req, res) {
    const nomina = await nominasService.cerrar(
        req.usuarioId,
        req.params.id
    );

    res.status(200).json({
        ok: true,
        mensaje: 'Nómina cerrada correctamente',
        nomina
    });
}

module.exports = {abrir, listar, obtenerPorId, cerrar};