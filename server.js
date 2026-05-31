require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET = process.env.SESSION_SECRET || 'currocheck-secret-2024';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 7 * 24 * 60 * 60 * 1000 } // 7 days
}));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/empleos', require('./routes/empleos'));
app.use('/api/usuario', require('./routes/usuario'));
app.use('/api/salarios', require('./routes/salarios'));

// Sitemap.xml for SEO
app.get('/sitemap.xml', (req, res) => {
  const db = require('./db/init');
  const empleos = db.get('empleos').value();
  const base = process.env.BASE_URL || `https://${req.headers.host}`;
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${base}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>
  <url><loc>${base}/salarios</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>${base}/empleos</loc><changefreq>daily</changefreq><priority>0.9</priority></url>
`;
  empleos.forEach(e => {
    xml += `  <url><loc>${base}/empleo/${e.id}</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>\n`;
  });
  xml += `</urlset>`;
  res.set('Content-Type', 'application/xml');
  res.send(xml);
});

// Robots.txt
app.get('/robots.txt', (req, res) => {
  const base = process.env.BASE_URL || `https://${req.headers.host}`;
  res.type('text/plain');
  res.send(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${base}/sitemap.xml`);
});

// SPA fallback — all other routes serve index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`CurroCheck corriendo en puerto ${PORT}`);
});
