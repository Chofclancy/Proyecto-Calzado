const mongoose = require('mongoose');

//subdocumento para cada tarea realizada por el pespuntador
const tareaSchema = new mongoose.Schema({
    estilo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Estilo',
        required: true
    },

    fecha: {
        type: Date,
        required: true,
        default: Date.now
    },

    pares: {
        type: Number,
        required: true,
        min: 1,
        validate: {
            validator: Number.isInteger,
            message: 'La cantidad de pares debe ser un número entero'
        }
    },

    subtotal: {
        type: Number,
        required: true,
        min: 0
    }
});

//modelo principal de nómina
const nominaSchema = new mongoose.Schema({

    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },

    fechaInicio: {
        type: Date,
        required: true,
        default: Date.now
    },

    fechaCierre: {
        type: Date,
        default: null
    },

    estado: {
        type: String,
        enum: ['abierta', 'cerrada'],
        default: 'abierta',
        required: true
    },

    totalPares: {
        type: Number,
        default: 0,
        min: 0
    },

    totalGanado: {
        type: Number,
        default: 0,
        min: 0
    },

    notas: {
        type: String,
        trim: true,
        maxlength: 500,
        default: ''
    },

    tareas: {
        type: [tareaSchema],
        default: []
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Nomina', nominaSchema);