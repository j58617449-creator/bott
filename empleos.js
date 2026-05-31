const express = require('express');
const router = express.Router();
const db = require('../db/init');

// GET /api/empleos — search & filter
router.get('/', (req, res) => {
  const { q, ciudad, sector, modalidad, salario_min, page = 1, limit = 12 } = req.query;
  let empleos = db.get('empleos').value();

  if (q) {
    const qLow = q.toLowerCase();
    empleos = empleos.filter(e =>
      e.titulo.toLowerCase().includes(qLow) ||
      e.empresa.toLowerCase().includes(qLow) ||
      e.sector.toLowerCase().includes(qLow) ||
      (e.requisitos || []).some(r => r.toLowerCase().includes(qLow))
    );
  }
  if (ciudad && ciudad !== 'todas') {
    empleos = empleos.filter(e => e.ciudad.toLowerCase().includes(ciudad.toLowerCase()) || e.provincia.toLowerCase().includes(ciudad.toLowerCase()));
  }
  if (sector && sector !== 'todos') {
    empleos = empleos.filter(e => e.sector === sector);
  }
  if (modalidad && modalidad !== 'todas') {
    empleos = empleos.filter(e => e.modalidad === modalidad);
  }
  if (salario_min) {
    empleos = empleos.filter(e => e.salario_min >= parseInt(salario_min));
  }

  // Sort: destacados first, then by date
  empleos.sort((a, b) => {
    if (a.destacado && !b.destacado) return -1;
    if (!a.destacado && b.destacado) return 1;
    return new Date(b.fecha) - new Date(a.fecha);
  });

  const total = empleos.length;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  const paginated = empleos.slice(offset, offset + parseInt(limit));

  // Log search to historial if user is logged in
  res.json({ empleos: paginated, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
});

// GET /api/empleos/:id
router.get('/:id', (req, res) => {
  const empleo = db.get('empleos').find({ id: parseInt(req.params.id) }).value();
  if (!empleo) return res.status(404).json({ error: 'Oferta no encontrada' });
  res.json(empleo);
});

// GET /api/empleos/destacados
router.get('/meta/destacados', (req, res) => {
  const destacados = db.get('empleos').filter({ destacado: true }).value().slice(0, 6);
  res.json(destacados);
});

// GET /api/empleos/sectores
router.get('/meta/sectores', (req, res) => {
  const empleos = db.get('empleos').value();
  const sectores = [...new Set(empleos.map(e => e.sector))].sort();
  res.json(sectores);
});

module.exports = router;
