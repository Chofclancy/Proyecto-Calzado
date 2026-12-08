const Joi = require('joi');

const camposEstilo = {
    codigo: Joi.string().trim(),
    nombre: Joi.string().trim(),
    precioPorPar: Joi.number().min(0),
    fotoPrincipal: Joi.string().trim(),
    imagenes: Joi.array().items(Joi.string().trim())
};

const camposRequeridos = {
    ...camposEstilo,
    codigo: camposEstilo.codigo.required(),
    nombre: camposEstilo.nombre.required(),
    precioPorPar: camposEstilo.precioPorPar.required(),
    fotoPrincipal: camposEstilo.fotoPrincipal.required()
};

const crearEstiloSchema = Joi.object({
    ...camposRequeridos,
    imagenes: camposEstilo.imagenes.default([])
});

const actualizarEstiloSchema = Joi.object(camposEstilo).min(1);
const reemplazarEstiloSchema = Joi.object({
    ...camposRequeridos,
    imagenes: camposEstilo.imagenes.default([])
});
const listarEstilosSchema = Joi.object({
    q: Joi.string().trim().allow(''),
    precioMin: Joi.number().min(0),
    precioMax: Joi.number().min(0),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).default(10)
}).custom(function (consulta, helpers) {
    if (consulta.precioMin !== undefined
        && consulta.precioMax !== undefined
        && consulta.precioMin > consulta.precioMax) {
        return helpers.error('any.invalid');
    }
    return consulta;
}).messages({
    'any.invalid': 'precioMin no puede ser mayor que precioMax'
});

module.exports = {
    crear: crearEstiloSchema,
    actualizar: actualizarEstiloSchema,
    reemplazar: reemplazarEstiloSchema,
    listar: listarEstilosSchema
};