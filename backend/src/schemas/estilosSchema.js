const Joi = require('joi');

const imagenSchema = Joi.object({
    url: Joi.string().trim().uri({ scheme: ['http', 'https'] }).required(),
    alt: Joi.string().trim().allow('').default(''),
    orden: Joi.number().integer().min(0).default(0)
});

const estilosSchema = Joi.object({
    codigo: Joi.string().trim().required(),
    nombre: Joi.string().trim().required(),
    precio: Joi.number().min(0).required(),
    notas: Joi.string().trim().allow(''),
    imagenPrincipal: Joi.string().trim().uri({ scheme: ['http', 'https'] }).required(),
    imagenes: Joi.array().items(imagenSchema).default([])
});

module.exports = estilosSchema;