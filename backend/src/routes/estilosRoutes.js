const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const estilosController = require('../controllers/estilosController');
const notasController = require('../controllers/notasController');
const auth = require('../middlewares/auth');
const validar = require('../middlewares/validar');
const estilosSchema = require('../schemas/estilosSchema');
const notasSchema = require('../schemas/notasSchema');

const soloPersonalAutorizado = auth.autorizar('supervisor', 'dueño');

const directorioFotos = path.join(__dirname, '..', '..', 'uploads', 'estilos');
fs.mkdirSync(directorioFotos, { recursive: true });

const almacenamiento = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, directorioFotos);
    },
    filename: function (req, file, cb) {
        const extension = path.extname(file.originalname).toLowerCase();
        cb(null, Date.now() + '-' + Math.round(Math.random() * 1e9) + extension);
    }
});

const subirFotos = multer({
    storage: almacenamiento,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: function (req, file, cb) {
        if (!file.mimetype.startsWith('image/')) {
            return cb(new Error('Solo se permiten archivos de imagen'));
        }
        cb(null, true);
    }
}).fields([
    { name: 'fotoPrincipal', maxCount: 1 },
    { name: 'imagenes', maxCount: 10 }
]);

function prepararFotos(req, res, next) {
    const urlPrincipal = req.files && req.files.fotoPrincipal
        ? req.protocol + '://' + req.get('host') + '/uploads/estilos/' + req.files.fotoPrincipal[0].filename
        : (req.body.fotoPrincipalUrl || '');

    if (urlPrincipal) {
        req.body.fotoPrincipal = urlPrincipal;
    }

    let existentes = [];
    if (req.body.imagenesExistentes) {
        try {
            existentes = JSON.parse(req.body.imagenesExistentes);
        } catch (error) {
            existentes = [];
        }
    }

    const nuevas = req.files && req.files.imagenes
        ? req.files.imagenes.map(function (archivo) {
            return req.protocol + '://' + req.get('host') + '/uploads/estilos/' + archivo.filename;
        })
        : [];

    if (req.body.imagenesExistentes !== undefined || nuevas.length > 0) {
        req.body.imagenes = existentes.concat(nuevas);
    }

    delete req.body.fotoPrincipalUrl;
    delete req.body.imagenesExistentes;
    next();
}

router.use(auth.autenticar);

router.get('/', validar(estilosSchema.listar, 'query', 'consultaEstilos'), estilosController.listar);
router.get('/:id/notas', notasController.listarPorEstilo);
router.post('/:id/notas', validar(notasSchema.crear), notasController.crear);
router.get('/:id', estilosController.obtenerPorId);
router.post('/', soloPersonalAutorizado, subirFotos, prepararFotos, validar(estilosSchema.crear), estilosController.crear);
router.put('/:id', soloPersonalAutorizado, subirFotos, prepararFotos, validar(estilosSchema.reemplazar), estilosController.actualizar);
router.patch('/:id', soloPersonalAutorizado, subirFotos, prepararFotos, validar(estilosSchema.actualizar), estilosController.actualizar);
router.delete('/:id', soloPersonalAutorizado, estilosController.eliminar);

module.exports = router;
