const usuarioService = require('../services/usuarioService');

async function registro(req, res) {
    const usuario = await usuarioService.registrar(req.body);
    res.status(201).json({ ok: true, usuario: usuario });
}

async function login(req, res) {
    const resultado = await usuarioService.login(req.body);
    res.status(200).json({ ok: true, token: resultado.token, usuario: resultado.usuario });
}

async function perfil(req, res) {
    const usuario = await usuarioService.obtenerPorId(req.usuarioId);
    res.status(200).json({ ok: true, usuario: usuario });
}

module.exports = {
    registro: registro,
    login: login,
    perfil: perfil
};