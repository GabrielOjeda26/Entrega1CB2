
const passport = require('passport');
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const LocalStrategy = require('passport-local').Strategy;
const User = require('../models/user');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

// Opciones JWT
const opts = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: JWT_SECRET
};

// Estrategia JWT genérica (puedes usarla para auth en rutas)
passport.use('jwt', new JwtStrategy(opts, async (payload, done) => {
  try {
    const user = await User.findById(payload.id).select('-password');
    if (!user) return done(null, false, { message: 'Usuario no encontrado' });
    return done(null, user);
  } catch (err) {
    return done(err, false);
  }
}));

// Estrategia 'current' — hace exactamente lo pedido para /api/sessions/current
passport.use('current', new JwtStrategy(opts, async (payload, done) => {
  try {
    const user = await User.findById(payload.id).select('-password');
    if (!user) return done(null, false, { message: 'Token inválido' });
    return done(null, user);
  } catch (err) {
    return done(err, false);
  }
}));

// (Opcional) Local strategy para "login" si querés usar passport para login
passport.use('login', new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
  try {
    const user = await User.findOne({ email });
    if (!user) return done(null, false, { message: 'Usuario no existe' });
    const valid = user.isValidPassword(password);
    if (!valid) return done(null, false, { message: 'Contraseña incorrecta' });
    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

module.exports = passport;
