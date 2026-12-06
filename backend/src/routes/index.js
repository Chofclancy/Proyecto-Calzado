const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const estilosRoutes = require('./estilosRoutes');

router.get('/health', function (req, res) {
    res.json({ ok: true, mensaje: 'API de Calzado funcionando' });
});

router.use('/auth', authRoutes);
router.use('/estilos', estilosRoutes);

module.exports = router;