const AppError = require('../utils/AppError');

function rutaNoEncontrada(req, res, next) {
    next(new AppError('Ruta no encontrada', 404));
}

function manejarErrores(error, req, res, next) {
    var codigo = 500;
    var mensaje = 'Error interno del servidor';

    if (error.codigo) {
        codigo = error.codigo;
        mensaje = error.message;
    }

    if (error.code === 11000) {
        codigo = 409;
        var codigoDuplicado = error.keyValue && error.keyValue.codigo;
        mensaje = codigoDuplicado
            ? 'Ya existe un estilo con el código ' + codigoDuplicado
            : 'Ya existe un registro con ese valor';
    }

    if (error.name === 'CastError') {
        codigo = 400;
        mensaje = 'El id no es válido';
    }

    if (error.type === 'entity.parse.failed') {
        codigo = 400;
        mensaje = 'El JSON enviado no es válido';
    }

    if (codigo === 500) {
        console.log(error);
    }

    res.status(codigo).json({ ok: false, mensaje: mensaje });
}

module.exports = {
    rutaNoEncontrada: rutaNoEncontrada,
    manejarErrores: manejarErrores
};