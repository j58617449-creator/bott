# ✦ CurroCheck — Buscador de Empleo en España

Buscador de ofertas de trabajo con salarios reales, sistema de usuarios (login/registro), historial de búsquedas y favoritos. Listo para monetizar con Google AdSense.

## 🚀 Subir a Render.com (paso a paso)

### 1. Sube el proyecto a GitHub

1. Ve a [github.com](https://github.com) → "New repository"
2. Ponle nombre: `currocheck`
3. Haz clic en "uploading an existing file" y sube **todos** los archivos del proyecto
   - ⚠️ **NO subas** la carpeta `node_modules/` ni el archivo `db/db.json`
4. Confirma el commit

### 2. Crea un .gitignore antes de subir

Crea un archivo llamado `.gitignore` con este contenido:
```
node_modules/
db/db.json
.env
```

### 3. Despliega en Render

1. Ve a [render.com](https://render.com) → Regístrate gratis
2. "New +" → "Web Service"
3. Conecta tu cuenta de GitHub y selecciona el repo `currocheck`
4. Configura:
   - **Name:** currocheck
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Plan:** Free (para empezar)
5. En "Environment Variables" añade:
   - `SESSION_SECRET` → cualquier texto largo aleatorio (ej: `mi_secreto_currocheck_2024_abc123`)
   - `NODE_ENV` → `production`
6. Haz clic en "Create Web Service"

En 3-5 minutos tendrás la web en: `https://currocheck.onrender.com`

---

## 💰 Activar Google AdSense

Cuando tengas tráfico y Google apruebe tu web:

1. Abre `public/index.html`
2. Descomenta la línea del script de AdSense y reemplaza `ca-pub-XXXX` con tu Publisher ID
3. Los slots de anuncios ya están colocados estratégicamente en:
   - Banner top (debajo del hero)
   - Sidebar en la página de empleos
   - Entre secciones en la home
   - Footer de la página de salarios

---

## 📁 Estructura del proyecto

```
currocheck/
├── server.js          # Servidor Express principal
├── package.json       # Dependencias
├── render.yaml        # Config de deploy automático
├── .env.example       # Variables de entorno de ejemplo
├── db/
│   └── init.js        # Base de datos (lowdb) + datos de ejemplo
├── routes/
│   ├── auth.js        # Login, registro, logout
│   ├── empleos.js     # API de ofertas de trabajo
│   ├── usuario.js     # Favoritos e historial
│   └── salarios.js    # API de salarios
└── public/
    ├── index.html     # SPA principal
    ├── css/style.css  # Estilos
    └── js/app.js      # Lógica frontend
```

---

## ⚙️ Ejecutar en local

```bash
npm install
cp .env.example .env
node server.js
# Abre http://localhost:3000
```

---

## 📈 Estrategia SEO para conseguir tráfico

Keywords de alto volumen ya integradas:
- "ofertas de trabajo [ciudad]" — millones de búsquedas/mes
- "trabajo remoto España"
- "sueldo medio [profesión] España"
- "empleo [sector] [ciudad]"

El sitemap en `/sitemap.xml` y robots.txt en `/robots.txt` ya están configurados.

---

## 🔮 Próximas mejoras (para escalar)

- [ ] Alertas de empleo por email (Nodemailer)
- [ ] Integración con API real de empleo (Adzuna, Infojobs API)
- [ ] Plan Premium sin anuncios (Stripe)
- [ ] Panel de empresa para publicar ofertas
- [ ] Blog de consejos de empleo (SEO de largo plazo)
