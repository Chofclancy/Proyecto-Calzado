const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const validar = require('../middlewares/validar');
const auth = require('../middlewares/auth');
const usuarioSchema = require('../schemas/usuarioSchema');

router.post('/registro', validar(usuarioSchema.registroSchema), authController.registro);
router.post('/login', validar(usuarioSchema.loginSchema), authController.login);
router.get('/perfil', auth.verificarToken, authController.perfil);

module.exports = router;