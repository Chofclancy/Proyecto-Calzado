const express = require('express');
const router = express.Router();

const nominasController = require('../controllers/nominasController');
const tareasNominaController = require('../controllers/tareasNominaController');
const validar = require('../middlewares/validar');
const { autenticar } = require('../middlewares/auth');

const {registrarTareaSchema, actualizarTareaSchema} = require('../schemas/tareasNomina');

router.use(autenticar);

//operaciones de nóminas
router.post('/', nominasController.abrir);
router.get('/', nominasController.listar);
router.get('/:id', nominasController.obtenerPorId);
router.patch('/:id/cerrar', nominasController.cerrar);

//operaciones de tareas
router.get('/:id/tareas', tareasNominaController.listar);
router.post('/:id/tareas', validar(registrarTareaSchema), tareasNominaController.registrar);
router.put('/:id/tareas/:tareaId', validar(actualizarTareaSchema), tareasNominaController.actualizar);
router.delete('/:id/tareas/:tareaId', tareasNominaController.eliminar);

module.exports = router;