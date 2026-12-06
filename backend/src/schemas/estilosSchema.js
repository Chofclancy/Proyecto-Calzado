const Joi = require('joi');

const imagenSchema = Joi.object({
    url: Joi.string().trim().uri({ scheme: ['http', 'https'] }).required(),
    alt: Joi.string().trim().allow('').default(''),
    orden: Joi.number().integer().min(0).default(0)
});

const camposEstilo = {
    codigo: Joi.string().trim(),
    nombre: Joi.string().trim(),
    precio: Joi.number().min(0),
    notas: Joi.string().trim().allow(''),
    imagenPrincipal: Joi.string().trim().uri({ scheme: ['http', 'https'] }),
    imagenes: Joi.array().items(imagenSchema)
};

const crearEstiloSchema = Joi.object({
    ...camposEstilo,
    codigo: camposEstilo.codigo.required(),
    nombre: camposEstilo.nombre.required(),
    precioPar: camposEstilo.precio.required(),
    imagenPrincipal: camposEstilo.imagenPrincipal.required(),
    imagenes: camposEstilo.imagenes.default([])
});

const actualizarEstiloSchema = Joi.object(camposEstilo).min(1);

module.exports = {
    crear: crearEstiloSchema,
    actualizar: actualizarEstiloSchema
};