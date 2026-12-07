const express = require('express');
const router = express.Router();

const notasController = require('../controllers/notasController');
const auth = require('../middlewares/auth');
const validar = require('../middlewares/validar');
const notasSchema = require('../schemas/notasSchema');

router.use(auth.autenticar);

router.put('/:id', validar(notasSchema.actualizar), notasController.actualizar);
router.delete('/:id', notasController.eliminar);

module.exports = router;
