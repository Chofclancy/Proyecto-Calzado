const tareasNominaService = require('../services/tareasNominaService');

async function listar(req, res) {
    const resultado = await tareasNominaService.listar(
        req.usuarioId,
        req.params.id,
        req.query
    );

    res.status(200).json({
        ok: true,
        ...resultado
    });
}

async function registrar(req, res) {
    const tarea = await tareasNominaService.registrar(
        req.usuarioId,
        req.params.id,
        req.body
    );

    res.status(201).json({
        ok: true,
        mensaje: 'Tarea registrada correctamente',
        tarea
    });
}

async function actualizar(req, res) {
    const tarea = await tareasNominaService.actualizar(
        req.usuarioId,
        req.params.id,
        req.params.tareaId,
        req.body
    );

    res.status(200).json({
        ok: true,
        mensaje: 'Tarea actualizada correctamente',
        tarea
    });
}

async function eliminar(req, res) {
    await tareasNominaService.eliminar(
        req.usuarioId,
        req.params.id,
        req.params.tareaId
    );

    res.status(200).json({
        ok: true,
        mensaje: 'Tarea eliminada correctamente'
    });
}

module.exports = {listar, registrar, actualizar, eliminar};