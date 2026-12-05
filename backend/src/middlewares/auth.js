const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

function verificarToken(req, res, next) {
    const cabecera = req.headers.authorization;

    if (!cabecera || !cabecera.startsWith('Bearer ')) {
        return next(new AppError('Debes iniciar sesión', 401));
    }

    const token = cabecera.split(' ')[1];

    try {
        const datos = jwt.verify(token, process.env.JWT_SECRET);
        req.usuarioId = datos.id;
    } catch (error) {
        return next(new AppError('Sesión inválida o expirada', 401));
    }

    next();
}

module.exports = {
    verificarToken: verificarToken
};