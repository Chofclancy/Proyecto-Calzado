const usuarioService = require('../services/usuarioService');

async function miPerfil(req, res) {
    const usuario = await usuarioService.obtenerPorId(req.usuarioId);
    res.status(200).json({ ok: true, usuario: usuario });
}

async function actualizarMiPerfil(req, res) {
    const usuario = await usuarioService.actualizar(req.usuarioId, req.body);
    res.status(200).json({ ok: true, usuario: usuario });
}

async function listar(req, res) {
    const usuarios = await usuarioService.listar();
    res.status(200).json({ ok: true, usuarios: usuarios });
}

async function obtener(req, res) {
    const usuario = await usuarioService.obtenerPorId(req.params.id);
    res.status(200).json({ ok: true, usuario: usuario });
}

async function crear(req, res) {
    const usuario = await usuarioService.crear(req.body);
    res.status(201).json({ ok: true, usuario: usuario });
}

async function actualizar(req, res) {
    const usuario = await usuarioService.actualizar(req.params.id, req.body);
    res.status(200).json({ ok: true, usuario: usuario });
}

async function cambiarRol(req, res) {
    const usuario = await usuarioService.cambiarRol(req.params.id, req.body.rol, req.usuarioId);
    res.status(200).json({ ok: true, usuario: usuario });
}

async function eliminar(req, res) {
    await usuarioService.eliminar(req.params.id, req.usuarioId);
    res.status(200).json({ ok: true, mensaje: 'Usuario eliminado' });
}

module.exports = {
    miPerfil: miPerfil,
    actualizarMiPerfil: actualizarMiPerfil,
    listar: listar,
    obtener: obtener,
    crear: crear,
    actualizar: actualizar,
    cambiarRol: cambiarRol,
    eliminar: eliminar
};