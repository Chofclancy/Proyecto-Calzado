const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const estilosRoutes = require('./estilosRoutes');
const notasRoutes = require('./notasRoutes');
const usuarioRoutes = require('./usuarioRoutes');
const nominasRoutes = require('./nominasRoutes');

router.get('/health', function (req, res) {
    res.json({ ok: true, mensaje: 'API de Calzado funcionando' });
});

router.use('/auth', authRoutes);
router.use('/estilos', estilosRoutes);
router.use('/notas', notasRoutes);
router.use('/usuarios', usuarioRoutes);
router.use('/nominas', nominasRoutes);

module.exports = router;