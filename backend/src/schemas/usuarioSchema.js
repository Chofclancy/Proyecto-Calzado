const Joi = require('joi');

const registroSchema = Joi.object({
    nombre: Joi.string().trim().min(3).max(60).required(),
    correo: Joi.string().trim().email().required(),
    password: Joi.string().min(6).max(50).required()
});

const loginSchema = Joi.object({
    correo: Joi.string().trim().email().required(),
    password: Joi.string().required()
});

const crearUsuarioSchema = Joi.object({
    nombre: Joi.string().trim().min(3).max(60).required(),
    correo: Joi.string().trim().email().required(),
    password: Joi.string().min(6).max(50).required(),
    rol: Joi.string().valid('pespuntador', 'supervisor', 'dueño').default('pespuntador')
});

const actualizarUsuarioSchema = Joi.object({
    nombre: Joi.string().trim().min(3).max(60),
    correo: Joi.string().trim().email(),
    password: Joi.string().min(6).max(50)
}).min(1);

const cambiarRolSchema = Joi.object({
    rol: Joi.string().valid('pespuntador', 'supervisor', 'dueño').required()
});

module.exports = {
    registroSchema: registroSchema,
    loginSchema: loginSchema,
    crearUsuarioSchema: crearUsuarioSchema,
    actualizarUsuarioSchema: actualizarUsuarioSchema,
    cambiarRolSchema: cambiarRolSchema
};