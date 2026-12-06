const mongoose = require('mongoose');

const estilosSchema = new mongoose.Schema({
    codigo: { type: String, required: true, unique: true, trim: true },
    nombre: { type: String, required: true, trim: true },
    precioPorPar: { type: Number, required: true, min: 0 },
    fotoPrincipal: { type: String, required: true, trim: true },
    imagenes: { type: [String], default: [] }
}, { timestamps: true });

module.exports = mongoose.model('Estilos', estilosSchema);