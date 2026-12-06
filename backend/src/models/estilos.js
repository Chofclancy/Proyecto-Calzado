const mongoose = require('mongoose');

const imagenSchema = new mongoose.Schema({
    url: { type: String, required: true, trim: true },
    alt: { type: String, default: '', trim: true },
    orden: { type: Number, default: 0, min: 0 }
}, { _id: false });

const estilosSchema = new mongoose.Schema({
    codigo: { type: String, required: true, trim: true },
    nombre: { type: String, required: true, trim: true },
    precioPar: { type: Number, required: true, min: 0 },
    notas: { type: String, required: false, trim: true },
    imagenPrincipal: { type: String, required: true, trim: true },
    imagenes: { type: [imagenSchema], default: [] }
}, { timestamps: true });

module.exports = mongoose.model('Estilos', estilosSchema);