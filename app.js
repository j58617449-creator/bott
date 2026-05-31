/* =============================================
   CURROCHECK — app.js (Frontend SPA)
   ============================================= */

// ---- STATE ----
const state = {
  currentPage: 'home',
  user: null,
  empleos: [],
  totalEmpleos: 0,
  currentPage_num: 1,
  favoritosIds: [],
  filtros: { q:'', ciudad:'', sector:'todos', modalidad:'todas', salario_min:'', sort:'relevancia' }
};

// ---- INIT ----
document.addEventListener('DOMContentLoaded', async () => {
  await checkAuth();
  loadSectores();
  loadFeaturedJobs();
  loadSalaryPreview();
  buildSectorsGrid();

  // Handle URL params
  const urlParams = new URLSearchParams(window.location.search);
  const qParam = urlParams.get('q');
  if (qParam) {
    state.filtros.q = qParam;
    navigate('empleos');
  }
});

// ---- ROUTING ----
function navigate(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

  const target = document.getElementById(`page-${page}`);
  if (target) {
    target.classList.add('active');
    state.currentPage = page;
    window.scrollTo(0, 0);
  }

  if (page === 'empleos') {
    loadEmpleos();
    loadSectoresSelect();
  } else if (page === 'salarios') {
    loadSalarios();
  } else if (page === 'dashboard') {
    if (!state.user) { openModal('loginModal'); return; }
    loadDashboard();
  }

  document.querySelectorAll(`.nav-link`).forEach(l => {
    if (l.getAttribute('onclick') && l.getAttribute('onclick').includes(`'${page}'`)) {
      l.classList.add('active');
    }
  });
}

// ---- AUTH ----
async function checkAuth() {
  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    if (data.loggedIn) {
      state.user = data;
      await loadFavoritosIds();
      updateNavUser(data);
    }
  } catch(e) {}
}

function updateNavUser(user) {
  document.getElementById('navAuth').classList.add('hidden');
  document.getElementById('navUser').classList.remove('hidden');
  document.getElementById('userNameNav').textContent = user.nombre.split(' ')[0];
  document.getElementById('userAvatar').textContent = user.nombre.charAt(0).toUpperCase();
}

async function doLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');
  errEl.classList.add('hidden');

  if (!email || !password) { showError(errEl, 'Por favor, rellena todos los campos'); return; }

  try {
    const res = await fetch('/api/auth/login', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) { showError(errEl, data.error); return; }

    state.user = data;
    await checkAuth();
    closeModal('loginModal');
    showToast(`¡Bienvenido/a de vuelta, ${data.nombre.split(' ')[0]}! 👋`, 'success');
  } catch(e) {
    showError(errEl, 'Error de conexión. Inténtalo de nuevo.');
  }
}

async function doRegister() {
  const nombre = document.getElementById('regNombre').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  const errEl = document.getElementById('registerError');
  errEl.classList.add('hidden');

  if (!nombre || !email || !password) { showError(errEl, 'Por favor, rellena todos los campos'); return; }

  try {
    const res = await fetch('/api/auth/register', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ nombre, email, password })
    });
    const data = await res.json();
    if (!res.ok) { showError(errEl, data.error); return; }

    await checkAuth();
    closeModal('registerModal');
    showToast(`¡Cuenta creada! Bienvenido/a, ${data.nombre.split(' ')[0]} 🎉`, 'success');
  } catch(e) {
    showError(errEl, 'Error de conexión. Inténtalo de nuevo.');
  }
}

async function logout() {
  await fetch('/api/auth/logout', { method:'POST' });
  state.user = null;
  state.favoritosIds = [];
  document.getElementById('navAuth').classList.remove('hidden');
  document.getElementById('navUser').classList.add('hidden');
  navigate('home');
  showToast('Sesión cerrada correctamente');
}

// ---- EMPLEOS ----
async function loadFeaturedJobs() {
  try {
    const res = await fetch('/api/empleos?limit=6');
    const data = await res.json();
    document.getElementById('featuredJobs').innerHTML = data.empleos.map(renderJobCard).join('');
    document.getElementById('totalEmpleos').textContent = data.total;
  } catch(e) {
    document.getElementById('featuredJobs').innerHTML = '<p class="loading-spinner">Error cargando empleos</p>';
  }
}

async function loadEmpleos() {
  const container = document.getElementById('jobsList');
  container.innerHTML = '<div class="loading-spinner">🔍 Buscando ofertas...</div>';

  const { q, ciudad, sector, modalidad, salario_min, sort } = state.filtros;
  const params = new URLSearchParams({
    q, ciudad, sector, modalidad,
    salario_min: salario_min || '',
    page: state.currentPage_num,
    limit: 10
  });

  try {
    const res = await fetch(`/api/empleos?${params}`);
    const data = await res.json();
    state.empleos = data.empleos;
    state.totalEmpleos = data.total;

    document.getElementById('resultsCount').textContent =
      `${data.total} oferta${data.total !== 1 ? 's' : ''} encontrada${data.total !== 1 ? 's' : ''}`;

    if (data.total === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">🔎</div><p>No se encontraron ofertas con esos filtros.<br/>Intenta ampliar la búsqueda.</p></div>`;
    } else {
      container.innerHTML = data.empleos.map(renderJobListCard).join('');
    }

    renderPagination(data.pages, data.page);

    // Save to historial
    if (state.user && q) {
      fetch('/api/usuario/historial', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ busqueda: q, resultados: data.total })
      });
    }
  } catch(e) {
    container.innerHTML = '<div class="loading-spinner">Error cargando empleos</div>';
  }
}

async function loadSectoresSelect() {
  try {
    const res = await fetch('/api/empleos/meta/sectores');
    const sectores = await res.json();
    const sel = document.getElementById('filterSector');
    sel.innerHTML = '<option value="todos">Todos los sectores</option>' +
      sectores.map(s => `<option value="${s}">${s}</option>`).join('');
  } catch(e) {}
}

async function loadFavoritosIds() {
  if (!state.user) return;
  try {
    const res = await fetch('/api/usuario/favoritos/ids');
    state.favoritosIds = await res.json();
  } catch(e) {}
}

function applyFilters() {
  state.filtros.q = document.getElementById('filterQ').value.trim();
  state.filtros.ciudad = document.getElementById('filterCiudad').value.trim();
  state.filtros.sector = document.getElementById('filterSector').value;
  state.filtros.modalidad = document.getElementById('filterModalidad').value;
  state.filtros.salario_min = document.getElementById('filterSalario').value;
  state.currentPage_num = 1;
  loadEmpleos();
}

function resetFilters() {
  document.getElementById('filterQ').value = '';
  document.getElementById('filterCiudad').value = '';
  document.getElementById('filterSector').value = 'todos';
  document.getElementById('filterModalidad').value = 'todas';
  document.getElementById('filterSalario').value = '';
  state.filtros = { q:'', ciudad:'', sector:'todos', modalidad:'todas', salario_min:'', sort:'relevancia' };
  state.currentPage_num = 1;
  loadEmpleos();
}

function renderPagination(pages, current) {
  const el = document.getElementById('pagination');
  if (pages <= 1) { el.innerHTML = ''; return; }
  let html = '';
  for (let i = 1; i <= pages; i++) {
    html += `<button class="page-btn ${i === current ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
  }
  el.innerHTML = html;
}

function goToPage(p) {
  state.currentPage_num = p;
  loadEmpleos();
  window.scrollTo(0, 200);
}

// ---- JOB CARDS ----
function renderJobCard(e) {
  const isFav = state.favoritosIds.includes(e.id);
  const modal = e.modalidad === 'Remoto' ? 'badge-modal remoto' : 'badge-modal';
  const sal = formatSalario(e.salario_min, e.salario_max);
  return `
    <div class="job-card ${e.destacado ? 'destacado' : ''}" onclick="showJobDetail(${e.id})">
      <div class="job-top">
        <div class="job-logo">${e.logo}</div>
        <div class="job-info">
          <div class="job-title">${e.titulo}</div>
          <div class="job-company">${e.empresa}</div>
        </div>
      </div>
      <div class="job-meta">
        <span class="badge badge-city">📍 ${e.ciudad}</span>
        <span class="badge ${modal}">${e.modalidad}</span>
        <span class="badge badge-tipo">${e.tipo}</span>
      </div>
      <div class="job-salary">${sal}</div>
      <div class="job-footer">
        <span class="job-date">${formatDate(e.fecha)}</span>
        <button class="fav-btn ${isFav ? 'active' : ''}" onclick="event.stopPropagation();toggleFav(${e.id},this)">${isFav ? '❤️' : '🤍'}</button>
      </div>
    </div>`;
}

function renderJobListCard(e) {
  const isFav = state.favoritosIds.includes(e.id);
  const modal = e.modalidad === 'Remoto' ? 'badge-modal remoto' : 'badge-modal';
  const sal = formatSalario(e.salario_min, e.salario_max);
  return `
    <div class="job-list-card ${e.destacado ? 'destacado' : ''}" onclick="showJobDetail(${e.id})">
      <div class="job-logo">${e.logo}</div>
      <div class="job-list-body">
        <div class="job-list-title">${e.titulo}</div>
        <div class="job-list-company">${e.empresa} · ${e.ciudad}</div>
        <div class="job-meta" style="margin-top:6px">
          <span class="badge ${modal}">${e.modalidad}</span>
          <span class="badge badge-city">📍 ${e.sector}</span>
        </div>
      </div>
      <div class="job-list-right">
        <div class="job-list-salary">${sal}</div>
        <div class="job-list-date">${formatDate(e.fecha)}</div>
        <button class="fav-btn ${isFav ? 'active' : ''}" onclick="event.stopPropagation();toggleFav(${e.id},this)" style="margin-top:4px">${isFav ? '❤️' : '🤍'}</button>
      </div>
    </div>`;
}

async function showJobDetail(id) {
  const res = await fetch(`/api/empleos/${id}`);
  const e = await res.json();
  const isFav = state.favoritosIds.includes(e.id);
  const sal = formatSalario(e.salario_min, e.salario_max);

  document.getElementById('jobModalContent').innerHTML = `
    <div class="jm-header">
      <div class="jm-top">
        <div class="jm-logo">${e.logo}</div>
        <div>
          <div class="jm-title">${e.titulo}</div>
          <div class="jm-company">${e.empresa} · ${e.ciudad}, ${e.provincia}</div>
        </div>
      </div>
      <div class="job-meta">
        <span class="badge ${e.modalidad === 'Remoto' ? 'badge-modal remoto' : 'badge-modal'}">${e.modalidad}</span>
        <span class="badge badge-city">📍 ${e.ciudad}</span>
        <span class="badge badge-tipo">${e.tipo}</span>
        <span class="badge badge-city">🏢 ${e.sector}</span>
      </div>
      <div class="jm-salary">${sal} / año</div>
    </div>
    <div class="jm-section">
      <h4>Descripción del puesto</h4>
      <p>${e.descripcion}</p>
    </div>
    ${e.requisitos && e.requisitos.length ? `
    <div class="jm-section">
      <h4>Requisitos y habilidades</h4>
      <div class="req-tags">${e.requisitos.map(r => `<span class="req-tag">${r}</span>`).join('')}</div>
    </div>` : ''}
    <div class="jm-actions">
      <button class="btn-apply" onclick="showToast('Redirigiendo a la oferta... 🚀','success');closeModal('jobModal')">Inscribirme ahora →</button>
      <button class="fav-btn" id="modalFavBtn" onclick="toggleFav(${e.id},this);document.getElementById('modalFavBtn').style.fontSize='1.4rem'" style="font-size:1.4rem;padding:8px">${isFav ? '❤️' : '🤍'}</button>
    </div>`;

  openModal('jobModal');
}

// ---- FAVORITES ----
async function toggleFav(empleoId, btn) {
  if (!state.user) { openModal('loginModal'); return; }
  try {
    const res = await fetch(`/api/usuario/favoritos/${empleoId}`, { method:'POST' });
    const data = await res.json();
    if (data.guardado) {
      state.favoritosIds.push(empleoId);
      btn.textContent = '❤️';
      btn.classList.add('active');
      showToast('Oferta guardada en favoritos ❤️', 'success');
    } else {
      state.favoritosIds = state.favoritosIds.filter(id => id !== empleoId);
      btn.textContent = '🤍';
      btn.classList.remove('active');
      showToast('Eliminado de favoritos');
    }
  } catch(e) {}
}

// ---- SALARIOS ----
async function loadSalaryPreview() {
  try {
    const res = await fetch('/api/salarios?limit=6');
    const data = await res.json();
    document.getElementById('salaryPreview').innerHTML = data.slice(0, 6).map(renderSalaryPreviewCard).join('');
  } catch(e) {}
}

async function loadSalarios() {
  const q = document.getElementById('salarySearch') ? document.getElementById('salarySearch').value : '';
  const sector = document.getElementById('salarySector') ? document.getElementById('salarySector').value : 'todos';
  const params = new URLSearchParams({ q, sector });

  try {
    const res = await fetch(`/api/salarios?${params}`);
    const data = await res.json();
    document.getElementById('salariosGrid').innerHTML = data.map(renderSalaryFullCard).join('');
  } catch(e) {}
}

function renderSalaryPreviewCard(s) {
  const fillPct = Math.round(((s.media - 15000) / (85000 - 15000)) * 100);
  return `
    <div class="salary-card">
      <div class="salary-card-header">
        <div class="salary-prof">${s.profesion}</div>
        <div class="salary-sector-tag">${s.sector}</div>
      </div>
      <div class="salary-media">${s.media.toLocaleString('es-ES')}€</div>
      <div class="salary-media-label">Salario medio</div>
      <div class="salary-bar-wrap" style="margin-top:0.75rem">
        <div class="salary-bar-bg"><div class="salary-bar-fill" style="width:${fillPct}%"></div></div>
        <div class="salary-range"><span>${s.salario_min.toLocaleString('es-ES')}€</span><span>${s.salario_max.toLocaleString('es-ES')}€</span></div>
      </div>
    </div>`;
}

function renderSalaryFullCard(s) {
  const fillPct = Math.round(((s.media - 15000) / (85000 - 15000)) * 100);
  return `
    <div class="salary-full-card">
      <div class="sfcard-header">
        <div class="sfcard-prof">${s.profesion}</div>
        <div class="sfcard-sector">${s.sector}</div>
      </div>
      <div class="sfcard-stats">
        <div class="sfcard-stat"><div class="val">${s.salario_min.toLocaleString('es-ES')}€</div><div class="lbl">Mínimo</div></div>
        <div class="sfcard-stat"><div class="val" style="color:var(--primary)">${s.media.toLocaleString('es-ES')}€</div><div class="lbl">Media</div></div>
        <div class="sfcard-stat"><div class="val">${s.salario_max.toLocaleString('es-ES')}€</div><div class="lbl">Máximo</div></div>
      </div>
      <div class="sfcard-bar-bg"><div class="sfcard-bar-fill" style="width:${fillPct}%"></div></div>
    </div>`;
}

// ---- SECTORS ----
const sectorData = {
  'Tecnología':  { icon:'💻', count:8 },
  'Salud':       { icon:'⚕️', count:4 },
  'Educación':   { icon:'📚', count:3 },
  'Finanzas':    { icon:'💰', count:3 },
  'Marketing':   { icon:'📣', count:3 },
  'Logística':   { icon:'📦', count:2 },
  'Construcción':{ icon:'🏗️', count:2 },
  'Hostelería':  { icon:'🍽️', count:2 },
  'Comercial':   { icon:'💼', count:2 },
};

function buildSectorsGrid() {
  const grid = document.getElementById('sectorsGrid');
  if (!grid) return;
  grid.innerHTML = Object.entries(sectorData).map(([name, d]) => `
    <div class="sector-card" onclick="filterBySector('${name}')">
      <div class="sector-icon">${d.icon}</div>
      <div class="sector-name">${name}</div>
      <div class="sector-count">${d.count} ofertas</div>
    </div>`).join('');
}

async function loadSectores() {
  // Sectors loaded statically for performance
}

function filterBySector(sector) {
  state.filtros.sector = sector;
  navigate('empleos');
  setTimeout(() => {
    document.getElementById('filterSector').value = sector;
  }, 100);
}

// ---- DASHBOARD ----
async function loadDashboard() {
  if (!state.user) return;
  const u = state.user;
  document.getElementById('dashName').textContent = u.nombre;
  document.getElementById('dashEmail').textContent = u.email;
  document.getElementById('dashAvatar').textContent = u.nombre.charAt(0).toUpperCase();

  // Stats
  try {
    const res = await fetch('/api/usuario/stats');
    const stats = await res.json();
    document.getElementById('dashStats').innerHTML = `
      <div class="dash-stat-card"><div class="num">${stats.favoritos}</div><div class="lbl">Ofertas guardadas</div></div>
      <div class="dash-stat-card"><div class="num">${stats.busquedas}</div><div class="lbl">Búsquedas realizadas</div></div>
      <div class="dash-stat-card"><div class="num">Free</div><div class="lbl">Plan actual</div></div>`;
  } catch(e) {}

  loadFavoritos();
  loadHistorial();
}

async function loadFavoritos() {
  try {
    const res = await fetch('/api/usuario/favoritos');
    const data = await res.json();
    const el = document.getElementById('favoritosList');
    if (data.length === 0) {
      el.innerHTML = `<div class="empty-state"><div class="empty-icon">🤍</div><p>Aún no tienes ofertas guardadas.<br/>Pulsa el ❤️ en cualquier oferta para guardarla.</p></div>`;
    } else {
      el.innerHTML = `<div class="jobs-grid">${data.map(renderJobCard).join('')}</div>`;
    }
  } catch(e) {}
}

async function loadHistorial() {
  try {
    const res = await fetch('/api/usuario/historial');
    const data = await res.json();
    const el = document.getElementById('historialList');
    if (data.length === 0) {
      el.innerHTML = `<div class="empty-state"><div class="empty-icon">🕘</div><p>Tu historial de búsquedas aparecerá aquí.</p></div>`;
    } else {
      el.innerHTML = data.map(h => `
        <div class="historial-item" onclick="searchFromHistory('${h.busqueda}')">
          <div>
            <div class="hist-q">🔍 ${h.busqueda}</div>
            <div class="hist-meta">${h.resultados} resultado${h.resultados !== 1 ? 's' : ''} · ${formatDate(h.fecha)}</div>
          </div>
          <span style="color:var(--text3);font-size:0.8rem">Buscar de nuevo →</span>
        </div>`).join('');
    }
  } catch(e) {}
}

function switchDashTab(tab, btn) {
  document.querySelectorAll('.dash-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.dash-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(`dash-${tab}`).classList.add('active');
}

function searchFromHistory(q) {
  state.filtros.q = q;
  navigate('empleos');
  setTimeout(() => document.getElementById('filterQ').value = q, 100);
}

// ---- SEARCH HELPERS ----
function doHeroSearch() {
  const q = document.getElementById('heroSearch').value.trim();
  const city = document.getElementById('heroCity').value.trim();
  state.filtros.q = q;
  state.filtros.ciudad = city;
  navigate('empleos');
  setTimeout(() => {
    if (q) document.getElementById('filterQ').value = q;
    if (city) document.getElementById('filterCiudad').value = city;
    applyFilters();
  }, 100);
}

function quickSearch(term) {
  state.filtros.q = term;
  navigate('empleos');
  setTimeout(() => {
    document.getElementById('filterQ').value = term;
    applyFilters();
  }, 100);
}

document.getElementById('heroSearch').addEventListener('keydown', e => {
  if (e.key === 'Enter') doHeroSearch();
});

// ---- MODALS ----
function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
  document.body.style.overflow = '';
}
function switchModal(from, to) {
  closeModal(from);
  openModal(to);
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay:not(.hidden)').forEach(m => {
      m.classList.add('hidden');
      document.body.style.overflow = '';
    });
  }
});

// ---- TOAST ----
function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast ${type}`;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3000);
}

function showError(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
}

// ---- UTILS ----
function formatSalario(min, max) {
  if (!min && !max) return 'Salario no especificado';
  const fmt = n => n >= 1000 ? `${(n/1000).toFixed(0)}K€` : `${n}€`;
  return `${fmt(min)} – ${fmt(max)}`;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now - d) / 86400000);
  if (diff === 0) return 'Hoy';
  if (diff === 1) return 'Ayer';
  if (diff < 7) return `Hace ${diff} días`;
  return d.toLocaleDateString('es-ES', { day:'numeric', month:'short' });
}
