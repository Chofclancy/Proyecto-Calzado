const notasService = require('../services/notasService');

async function listarPorEstilo(req, res) {
    const notas = await notasService.listarPorEstiloYUsuario(req.params.id, req.user.id);
    res.status(200).json({ ok: true, notas: notas });
}

async function crear(req, res) {
    const nota = await notasService.crear(req.params.id, req.user.id, req.body);
    res.status(201).json({ ok: true, nota: nota });
}

async function actualizar(req, res) {
    const nota = await notasService.actualizar(req.params.id, req.user.id, req.body);
    res.status(200).json({ ok: true, nota: nota });
}

async function eliminar(req, res) {
    const nota = await notasService.eliminar(req.params.id, req.user.id);
    res.status(200).json({ ok: true, nota: nota });
}

module.exports = {
    listarPorEstilo: listarPorEstilo,
    crear: crear,
    actualizar: actualizar,
    eliminar: eliminar
};
