const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const validar = require('../middlewares/validar');
const usuarioSchema = require('../schemas/usuarioSchema');

router.post('/registro', validar(usuarioSchema.registroSchema), authController.registro);

module.exports = router;