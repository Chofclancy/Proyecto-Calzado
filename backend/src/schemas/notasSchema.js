const Joi = require('joi');

const textoNota = Joi.string().trim()
    .min(1)
    .max(500)
    .required()
    .messages({
        'string.empty': 'El texto de la nota no puede estar vacío.',
        'string.min': 'El texto de la nota debe tener al menos {#limit} caracteres.',
        'string.max': 'El texto de la nota no puede tener más de {#limit} caracteres.'
    });

const crearNotaSchema = Joi.object({ texto: textoNota });
const actualizarNotaSchema = Joi.object({ texto: textoNota });

module.exports = {
    crear: crearNotaSchema,
    actualizar: actualizarNotaSchema
};