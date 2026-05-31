const express = require('express');
const router = express.Router();
const db = require('../db/init');

function requireAuth(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: 'Debes iniciar sesión' });
  next();
}

// GET /api/usuario/favoritos
router.get('/favoritos', requireAuth, (req, res) => {
  const favs = db.get('favoritos').filter({ userId: req.session.userId }).value();
  const empleoIds = favs.map(f => f.empleoId);
  const empleos = db.get('empleos').filter(e => empleoIds.includes(e.id)).value();
  res.json(empleos);
});

// POST /api/usuario/favoritos/:empleoId
router.post('/favoritos/:empleoId', requireAuth, (req, res) => {
  const empleoId = parseInt(req.params.empleoId);
  const existe = db.get('favoritos').find({ userId: req.session.userId, empleoId }).value();
  if (existe) {
    db.get('favoritos').remove({ userId: req.session.userId, empleoId }).write();
    return res.json({ guardado: false });
  }
  db.get('favoritos').push({ userId: req.session.userId, empleoId, fecha: new Date().toISOString() }).write();
  res.json({ guardado: true });
});

// GET /api/usuario/favoritos/ids
router.get('/favoritos/ids', requireAuth, (req, res) => {
  const favs = db.get('favoritos').filter({ userId: req.session.userId }).value();
  res.json(favs.map(f => f.empleoId));
});

// POST /api/usuario/historial
router.post('/historial', requireAuth, (req, res) => {
  const { busqueda, resultados } = req.body;
  if (!busqueda) return res.json({ ok: false });
  db.get('historial').push({
    id: Date.now().toString(),
    userId: req.session.userId,
    busqueda,
    resultados: resultados || 0,
    fecha: new Date().toISOString()
  }).write();
  // Keep only last 20 per user
  const hist = db.get('historial').filter({ userId: req.session.userId }).value();
  if (hist.length > 20) {
    const toRemove = hist.slice(0, hist.length - 20);
    toRemove.forEach(h => db.get('historial').remove({ id: h.id }).write());
  }
  res.json({ ok: true });
});

// GET /api/usuario/historial
router.get('/historial', requireAuth, (req, res) => {
  const hist = db.get('historial')
    .filter({ userId: req.session.userId })
    .value()
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
    .slice(0, 15);
  res.json(hist);
});

// GET /api/usuario/stats
router.get('/stats', requireAuth, (req, res) => {
  const favs = db.get('favoritos').filter({ userId: req.session.userId }).value().length;
  const busquedas = db.get('historial').filter({ userId: req.session.userId }).value().length;
  res.json({ favoritos: favs, busquedas });
});

module.exports = router;
