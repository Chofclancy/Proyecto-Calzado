const path = require('path');
const mongoose = require('mongoose');
const conectarDB = require('../config/db');

require('dotenv').config({
    path: path.resolve(__dirname, '..', '..', '.env')
});

async function ejecutarSeed(sembrar) {
    await conectarDB();

    try {
        await sembrar();
    } finally {
        await mongoose.disconnect();
    }
}

module.exports = ejecutarSeed;
