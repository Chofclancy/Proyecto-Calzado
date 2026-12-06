const mongoose = require('mongoose');

const estilosSchema = new mongoose.Schema({
    codigo: { type: String, required: true, trim: true },
    nombre: { type: String, required: true, trim: true },
    precio: { type: Number, required: true, min: 0 },
    notas: { type: String, required: false, trim: true },
    imagenPrincipal: { type: String, required: true, trim: true },
    imagenes: { type: [imagenSchema], default: [] }
}, { timestamps: true });

module.exports = mongoose.model('Estilos', estilosSchema);