const express = require('express');
const jwt = require('jsonwebtoken');
const passport = require('passport');
const User = require('../models/user');
require('dotenv').config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'changeme';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

// Registro
router.post('/register', async (req, res) => {
  try {
    const { first_name, last_name, email, age, password } = req.body;
    if (!email || !password || !first_name || !last_name) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ error: 'El email ya está en uso' });

    const user = new User({ first_name, last_name, email, age, password });
    await user.save();
    const userObj = user.toObject();
    delete userObj.password;
    return res.status(201).json({ message: 'Usuario creado', user: userObj });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al crear usuario' });
  }
});

// Login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if(!email || !password) return res.status(400).json({ error: 'Faltan credenciales' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Credenciales inválidas' });

    const valid = user.isValidPassword(password);
    if (!valid) return res.status(401).json({ error: 'Credenciales inválidas' });

    const payload = {
      id: user._id,
      email: user.email,
      role: user.role
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    return res.json({ message: 'Login exitoso', token });
  } catch (err) {
    next(err);
  }
});

// Current
router.get('/current', passport.authenticate('current', { session: false }), (req, res) => {
  if(!req.user) return res.status(401).json({ error: 'No autenticado' });
  return res.json({ user: req.user });
});

module.exports = router;
