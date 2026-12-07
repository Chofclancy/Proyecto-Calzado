const Joi = require('joi');

const camposEstilo = {
    codigo: Joi.string().trim(),
    nombre: Joi.string().trim(),
    precioPorPar: Joi.number().min(0),
    fotoPrincipal: Joi.string().trim(),
    imagenes: Joi.array().items(Joi.string().trim())
};

const crearEstiloSchema = Joi.object({
    ...camposEstilo,
    codigo: camposEstilo.codigo.required(),
    nombre: camposEstilo.nombre.required(),
    precioPorPar: camposEstilo.precioPorPar.required(),
    fotoPrincipal: camposEstilo.fotoPrincipal.required(),
    imagenes: camposEstilo.imagenes.default([])
});

const actualizarEstiloSchema = Joi.object(camposEstilo).min(1);

module.exports = {
    crear: crearEstiloSchema,
    actualizar: actualizarEstiloSchema
};