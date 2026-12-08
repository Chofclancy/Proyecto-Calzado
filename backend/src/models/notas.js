const mongoose = require('mongoose');

const notasSchema = new mongoose.Schema({
    texto: { type: String, required: true, trim: true },
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    estilo: { type: mongoose.Schema.Types.ObjectId, ref: 'Estilos', required: true }
}, { timestamps: true });

notasSchema.index({ usuario: 1, estilo: 1 });

module.exports = mongoose.model('NotaEstilo', notasSchema, 'notas');