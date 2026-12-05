const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');

router.get('/health', function (req, res) {
    res.json({ ok: true, mensaje: 'API de Calzado funcionando' });
});

router.use('/auth', authRoutes);

module.exports = router;