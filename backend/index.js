require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const conectarDB = require('./src/config/db');
const rutas = require('./src/routes');
const errorHandler = require('./src/middlewares/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', function (req, res) {
  res.send('Servidor funcionando');
});

app.use('/api/v1', rutas);

app.use(errorHandler.rutaNoEncontrada);
app.use(errorHandler.manejarErrores);

async function iniciar() {
  try {
    await conectarDB();
    app.listen(PORT, function () {
      console.log('Servidor corriendo en http://localhost:' + PORT);
    });
  } catch (error) {
    console.log('No se pudo conectar a MongoDB: ' + error.message);
    process.exit(1);
  }
}

iniciar();