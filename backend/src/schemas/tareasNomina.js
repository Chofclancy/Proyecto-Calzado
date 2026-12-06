const Joi = require('joi');

const registrarTareaSchema = Joi.object({
    estilo: Joi.string()
        .hex()
        .length(24)
        .required()
        .messages({
            'string.empty': 'Debes seleccionar un estilo',
            'string.hex': 'El identificador del estilo no es válido',
            'string.length': 'El identificador del estilo debe tener 24 caracteres',
            'any.required': 'El estilo es obligatorio'
        }),

    pares: Joi.number()
        .integer()
        .min(1)
        .required()
        .messages({
            'number.base': 'La cantidad de pares debe ser un número',
            'number.integer': 'La cantidad de pares debe ser un entero',
            'number.min': 'Debes registrar al menos un par',
            'any.required': 'La cantidad de pares es obligatoria'
        }),

    fecha: Joi.date()
        .iso()
        .optional()
        .messages({
            'date.base': 'La fecha proporcionada no es válida',
            'date.format': 'La fecha debe tener un formato ISO válido'
        })

    }).unknown(false);

module.exports = {
    registrarTareaSchema
};