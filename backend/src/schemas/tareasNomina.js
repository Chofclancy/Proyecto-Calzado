
const Joi = require('joi');

const registrarTareaSchema = Joi.object({
    estilo: Joi.string().hex().length(24).required(),
    pares: Joi.number().integer().min(1).required(),
    fecha: Joi.date().iso().optional()
}).unknown(false);

const actualizarTareaSchema = Joi.object({
    estilo: Joi.string().hex().length(24).optional(),
    pares: Joi.number().integer().min(1).optional(),
    fecha: Joi.date().iso().optional()
})
.min(1)
.unknown(false);

module.exports = {registrarTareaSchema,actualizarTareaSchema};