const express = require('express');
const router = express.Router();

const estilosController = require('../controllers/estilosController');
const validar = require('../middlewares/validar');
const estilosSchema = require('../schemas/estilosSchema');

router.post('/', validar(estilosSchema.crear), estilosController.crear);
router.get('/', estilosController.listar);
router.get('/:id', estilosController.obtenerPorId);
router.patch('/:id', validar(estilosSchema.actualizar), estilosController.actualizar);
router.delete('/:id', estilosController.eliminar);

module.exports = router;
