const AppError = require('../utils/AppError');

function validar(schema, fuente, destino) {
    const campoFuente = fuente || 'body';
    const campoDestino = destino || campoFuente;

    return function (req, res, next) {
        const opciones = { abortEarly: false };
        if (campoFuente === 'body') {
            opciones.stripUnknown = true;
        }

        const resultado = schema.validate(req[campoFuente] || {}, opciones);

        if (resultado.error) {
            const mensajes = resultado.error.details.map(function (detalle) {
                return detalle.message;
            });
            return next(new AppError(mensajes.join(', '), 400));
        }

        req[campoDestino] = resultado.value;
        next();
    };
}

module.exports = validar;