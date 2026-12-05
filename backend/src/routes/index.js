const express = require('express');
const router = express.Router();

router.get('/health', function (req, res) {
    res.json({ ok: true, mensaje: 'API de Calzado funcionando' });
});

module.exports = router;