const express = require('express');
const mongoose = require('mongoose');
const passport = require('./src/config/passport');
require('dotenv').config();


const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Inicializar passport
const passportInstance = require('./src/config/passport'); 
app.use(require('passport').initialize());

// Conexión DB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB conectado"))
  .catch(err => console.error("Error conectando a MongoDB:", err));


// Rutas
const sessionsRouter = require('./src/routes/sessions.router'); 
app.use('/api/sessions', sessionsRouter);

module.exports = app;

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
