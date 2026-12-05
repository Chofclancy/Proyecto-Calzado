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

module.exports = {
    registroSchema: registroSchema,
    loginSchema: loginSchema
};