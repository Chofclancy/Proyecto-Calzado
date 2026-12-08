const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

function autenticar(req, res, next) {
    const cabecera = req.headers.authorization;

    if (!cabecera || !cabecera.startsWith('Bearer ')) {
        return next(new AppError('Debes iniciar sesión', 401));
    }

    const token = cabecera.split(' ')[1];

    try {
        const datos = jwt.verify(token, process.env.JWT_SECRET);
        req.usuarioId = datos.id;
        req.usuarioRol = datos.rol;
        req.user = { id: datos.id, rol: datos.rol };
    } catch (error) {
        return next(new AppError('Sesión inválida o expirada', 401));
    }

    next();
}

function autorizar() {
    const rolesPermitidos = Array.from(arguments);

    return function (req, res, next) {
        if (rolesPermitidos.indexOf(req.usuarioRol) === -1) {
            return next(new AppError('No tienes permiso para realizar esta acción', 403));
        }
        next();
    };
}

module.exports = {
    autenticar: autenticar,
    verificarToken: autenticar,
    autorizar: autorizar
};