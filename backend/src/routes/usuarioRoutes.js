const express = require('express');
const router = express.Router();

const usuarioController = require('../controllers/usuarioController');
const validar = require('../middlewares/validar');
const auth = require('../middlewares/auth');
const usuarioSchema = require('../schemas/usuarioSchema');

const soloDueno = auth.autorizar('dueño');

router.use(auth.autenticar);

router.get('/me', usuarioController.miPerfil);
router.patch('/me', validar(usuarioSchema.actualizarUsuarioSchema), usuarioController.actualizarMiPerfil);

router.get('/', soloDueno, usuarioController.listar);
router.post('/', soloDueno, validar(usuarioSchema.crearUsuarioSchema), usuarioController.crear);
router.get('/:id', soloDueno, usuarioController.obtener);
router.patch('/:id/rol', soloDueno, validar(usuarioSchema.cambiarRolSchema), usuarioController.cambiarRol);
router.patch('/:id', soloDueno, validar(usuarioSchema.actualizarUsuarioSchema), usuarioController.actualizar);
router.delete('/:id', soloDueno, usuarioController.eliminar);

module.exports = router;