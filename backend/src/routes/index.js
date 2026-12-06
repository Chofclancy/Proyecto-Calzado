const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const estilosRoutes = require('./estilosRoutes');
const usuarioRoutes = require('./usuarioRoutes');

router.get('/health', function (req, res) {
    res.json({ ok: true, mensaje: 'API de Calzado funcionando' });
});

router.use('/auth', authRoutes);
router.use('/estilos', estilosRoutes);
router.use('/usuarios', usuarioRoutes);

module.exports = router;