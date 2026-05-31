const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db/init');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { nombre, email, password } = req.body;
    if (!nombre || !email || !password)
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    if (password.length < 6)
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });

    const existe = db.get('users').find({ email: email.toLowerCase() }).value();
    if (existe) return res.status(400).json({ error: 'Ya existe una cuenta con ese email' });

    const hash = await bcrypt.hash(password, 10);
    const user = {
      id: Date.now().toString(),
      nombre,
      email: email.toLowerCase(),
      password: hash,
      creado: new Date().toISOString(),
      plan: 'free',
    };
    db.get('users').push(user).write();

    req.session.userId = user.id;
    req.session.userName = user.nombre;
    res.json({ ok: true, nombre: user.nombre });
  } catch (e) {
    res.status(500).json({ error: 'Error interno' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email y contraseña requeridos' });

    const user = db.get('users').find({ email: email.toLowerCase() }).value();
    if (!user) return res.status(401).json({ error: 'Email o contraseña incorrectos' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'Email o contraseña incorrectos' });

    req.session.userId = user.id;
    req.session.userName = user.nombre;
    res.json({ ok: true, nombre: user.nombre });
  } catch (e) {
    res.status(500).json({ error: 'Error interno' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ ok: true });
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  if (!req.session.userId)
    return res.json({ loggedIn: false });
  const user = db.get('users').find({ id: req.session.userId }).value();
  if (!user) return res.json({ loggedIn: false });
  res.json({ loggedIn: true, nombre: user.nombre, email: user.email, plan: user.plan, creado: user.creado });
});

module.exports = router;
