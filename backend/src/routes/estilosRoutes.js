const express = require('express');
const router = express.Router();

const estilosController = require('../controllers/estilosController');
const notasController = require('../controllers/notasController');
const auth = require('../middlewares/auth');
const validar = require('../middlewares/validar');
const estilosSchema = require('../schemas/estilosSchema');
const notasSchema = require('../schemas/notasSchema');

const soloPersonalAutorizado = auth.autorizar('supervisor', 'dueño');

router.use(auth.autenticar);

router.get('/', validar(estilosSchema.listar, 'query', 'consultaEstilos'), estilosController.listar);
router.get('/:id/notas', notasController.listarPorEstilo);
router.post('/:id/notas', validar(notasSchema.crear), notasController.crear);
router.get('/:id', estilosController.obtenerPorId);
router.post('/', soloPersonalAutorizado, validar(estilosSchema.crear), estilosController.crear);
router.put('/:id', soloPersonalAutorizado, validar(estilosSchema.reemplazar), estilosController.actualizar);
router.patch('/:id', soloPersonalAutorizado, validar(estilosSchema.actualizar), estilosController.actualizar);
router.delete('/:id', soloPersonalAutorizado, estilosController.eliminar);

module.exports = router;
