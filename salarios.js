const express = require('express');
const router = express.Router();
const db = require('../db/init');

// GET /api/salarios
router.get('/', (req, res) => {
  const { sector, q } = req.query;
  let salarios = db.get('salarios').value();
  if (sector && sector !== 'todos') salarios = salarios.filter(s => s.sector === sector);
  if (q) {
    const qLow = q.toLowerCase();
    salarios = salarios.filter(s => s.profesion.toLowerCase().includes(qLow));
  }
  res.json(salarios);
});

module.exports = router;
