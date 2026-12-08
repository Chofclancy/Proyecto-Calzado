const Joi = require('joi');

const actualizarNotasSchema = Joi.object({

    notas: Joi.string()
        .trim()
        .max(500)
        .allow('')
        .required()
        .messages({
            'string.base': 'Las notas deben ser texto',
            'string.max': 'Las notas no pueden superar los 500 caracteres',
            'any.required': 'El campo notas es obligatorio'
        })

}).unknown(false);

module.exports = {actualizarNotasSchema};