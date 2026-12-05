const AppError = require('../utils/AppError');

function validar(schema) {
    return function (req, res, next) {
        const resultado = schema.validate(req.body || {}, {
            abortEarly: false,
            stripUnknown: true
        });

        if (resultado.error) {
            const mensajes = resultado.error.details.map(function (detalle) {
                return detalle.message;
            });
            return next(new AppError(mensajes.join(', '), 400));
        }

        req.body = resultado.value;
        next();
    };
}

module.exports = validar;