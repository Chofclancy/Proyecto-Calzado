const usuarioService = require('../services/usuarioService');

async function registro(req, res) {
    const usuario = await usuarioService.registrar(req.body);
    res.status(201).json({ ok: true, usuario: usuario });
}

module.exports = {
    registro: registro
};