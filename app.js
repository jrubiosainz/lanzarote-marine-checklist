const STORAGE_KEY = 'snorkel-checklist-seen-v2';
const ACTIVE_SPOT_KEY = 'snorkel-checklist-active-spot';
const LEGACY_KEY = 'lanzar…n-v1';
const CATEGORY_ICONS = {
  'Peces': '🐟', 'Rayas y tiburones': '🦈', 'Tortugas': '🐢', 'Moluscos': '🐙',
  'Crustáceos': '🦀', 'Equinodermos': '⭐', 'Cnidarios y otros': '🪸'
};

function readSeen() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (saved && !Array.isArray(saved)) return saved;
  } catch {}
  return {};
}

const state = {
  spots: [], species: [], activeSpot: null, seenBySpot: readSeen(),
  category: 'Todas', query: ''
};

try {
  const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || '[]');
  if (Array.isArray(legacy) && legacy.length && !state.seenBySpot.lanzarote) {
    state.seenBySpot.lanzarote = legacy;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.seenBySpot));
  }
} catch {}

const els = {
  grid: document.querySelector('#speciesGrid'), filters: document.querySelector('#filters'),
  search: document.querySelector('#searchInput'), seen: document.querySelector('#seenCount'),
  total: document.querySelector('#totalCount'), percentage: document.querySelector('#percentage'),
  bar: document.querySelector('#progressBar'), results: document.querySelector('#resultCount'),
  title: document.querySelector('#catalogTitle'), empty: document.querySelector('#emptyState'),
  template: document.querySelector('#cardTemplate'), reset: document.querySelector('#resetButton'),
  resetDialog: document.querySelector('#resetDialog'), confirmReset: document.querySelector('#confirmReset'),
  spotSelector: document.querySelector('#spotSelector'), spotName: document.querySelector('#spotName'),
  spotEyebrow: document.querySelector('#spotEyebrow'), spotDescription: document.querySelector('#spotDescription')
};

function seenSet() {
  return new Set(state.seenBySpot[state.activeSpot?.id] || []);
}
function saveSeen(set) {
  state.seenBySpot[state.activeSpot.id] = [...set];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.seenBySpot));
}
function normalized(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
function updateProgress() {
  const seen = seenSet();
  const count = state.species.filter(item => seen.has(item.id)).length;
  const pct = state.species.length ? Math.round(count / state.species.length * 100) : 0;
  els.seen.textContent = count;
  els.total.textContent = state.species.length;
  els.percentage.textContent = `${pct}%`;
  els.bar.style.width = `${pct}%`;
}
function filteredSpecies() {
  const query = normalized(state.query.trim());
  return state.species.filter(item => {
    const categoryMatches = state.category === 'Todas' || item.category === state.category;
    const haystack = normalized(`${item.commonNameEs} ${item.scientificName} ${item.habitat}`);
    return categoryMatches && (!query || haystack.includes(query));
  });
}
function celebrate(card, isSeen, name) {
  if (!isSeen) return;
  card.classList.remove('capture-pop');
  void card.offsetWidth;
  card.classList.add('capture-pop');
  setTimeout(() => card.classList.remove('capture-pop'), 650);
  if (navigator.vibrate) navigator.vibrate(35);
  const toast = document.createElement('div');
  toast.className = 'capture-toast';
  toast.innerHTML = `<span>✓</span><div><small>NUEVO AVISTAMIENTO</small><b>${name}</b></div>`;
  document.body.append(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => toast.classList.remove('show'), 1900);
  setTimeout(() => toast.remove(), 2300);
}
function createCard(item, index) {
  const card = els.template.content.firstElementChild.cloneNode(true);
  const toggle = card.querySelector('.species-card__toggle');
  const image = card.querySelector('img');
  const info = card.querySelector('.species-card__info');
  const seen = seenSet();
  const isSeen = seen.has(item.id);
  card.dataset.id = item.id;
  card.classList.toggle('seen', isSeen);
  card.style.setProperty('--delay', `${Math.min(index * 30, 360)}ms`);
  card.querySelector('h3').textContent = item.commonNameEs;
  card.querySelector('.latin').textContent = item.scientificName;
  card.querySelector('.habitat').textContent = item.habitat;
  card.querySelector('.category-badge').textContent = `${CATEGORY_ICONS[item.category] || '◉'} ${item.category}`;
  image.src = item.image || item.imageUrl;
  image.alt = `${item.commonNameEs} (${item.scientificName})`;
  image.addEventListener('load', () => card.classList.add('image-ready'));
  image.addEventListener('error', () => {
    image.removeAttribute('src');
    card.querySelector('.photo-wrap').classList.add('image-fallback');
    card.querySelector('.photo-wrap').dataset.icon = CATEGORY_ICONS[item.category] || '🌊';
  });
  info.href = item.sourceUrl || '#';
  info.title = item.attribution ? `Foto: ${item.attribution}` : 'Fuente de la fotografía';
  toggle.setAttribute('aria-pressed', String(isSeen));
  toggle.setAttribute('aria-label', `${isSeen ? 'Quitar' : 'Marcar'} ${item.commonNameEs} como vista`);
  toggle.addEventListener('click', () => {
    const current = seenSet();
    const willBeSeen = !current.has(item.id);
    willBeSeen ? current.add(item.id) : current.delete(item.id);
    saveSeen(current);
    card.classList.toggle('seen', willBeSeen);
    toggle.setAttribute('aria-pressed', String(willBeSeen));
    toggle.setAttribute('aria-label', `${willBeSeen ? 'Quitar' : 'Marcar'} ${item.commonNameEs} como vista`);
    updateProgress();
    celebrate(card, willBeSeen, item.commonNameEs);
  });
  return card;
}
function render() {
  const items = filteredSpecies();
  els.grid.replaceChildren(...items.map(createCard));
  els.results.textContent = `${items.length} ${items.length === 1 ? 'resultado' : 'resultados'}`;
  els.title.textContent = state.category === 'Todas' ? `Fauna de ${state.activeSpot.name}` : state.category;
  els.empty.hidden = items.length > 0;
}
function renderFilters() {
  const categories = ['Todas', ...new Set(state.species.map(item => item.category))];
  els.filters.replaceChildren(...categories.map(category => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `filter${category === state.category ? ' active' : ''}`;
    button.textContent = category === 'Todas' ? 'Todas' : `${CATEGORY_ICONS[category] || ''} ${category}`;
    button.setAttribute('aria-pressed', String(category === state.category));
    button.addEventListener('click', () => {
      state.category = category;
      renderFilters();
      render();
    });
    return button;
  }));
}
function renderSpots() {
  els.spotSelector.replaceChildren(...state.spots.map(spot => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `spot-card${spot.id === state.activeSpot?.id ? ' active' : ''}`;
    button.setAttribute('aria-pressed', String(spot.id === state.activeSpot?.id));
    button.innerHTML = `<span class="spot-card__icon">${spot.emoji}</span><span><b>${spot.name}</b><small>${spot.region} · ${spot.speciesCount} especies</small></span><i>✓</i>`;
    button.addEventListener('click', () => loadSpot(spot.id));
    return button;
  }));
}
async function loadSpot(id) {
  const spot = state.spots.find(item => item.id === id) || state.spots[0];
  if (!spot) return;
  document.body.classList.add('spot-loading');
  try {
    const response = await fetch(spot.catalog);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    state.species = await response.json();
    state.activeSpot = spot;
    state.category = 'Todas';
    state.query = '';
    els.search.value = '';
    els.spotName.textContent = spot.name;
    els.spotEyebrow.textContent = spot.eyebrow;
    els.spotDescription.textContent = spot.description;
    document.documentElement.style.setProperty('--spot-accent', spot.accent);
    localStorage.setItem(ACTIVE_SPOT_KEY, spot.id);
    renderSpots();
    renderFilters();
    updateProgress();
    render();
  } catch (error) {
    els.empty.hidden = false;
    els.empty.querySelector('h3').textContent = 'No pudimos cargar este catálogo';
    els.empty.querySelector('p').textContent = 'Comprueba tu conexión y vuelve a intentarlo.';
    console.error(error);
  } finally {
    document.body.classList.remove('spot-loading');
  }
}

els.search.addEventListener('input', event => { state.query = event.target.value; render(); });
els.reset.addEventListener('click', () => els.resetDialog.showModal());
els.confirmReset.addEventListener('click', () => {
  saveSeen(new Set());
  updateProgress();
  render();
});

try {
  const response = await fetch('spots.json');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  state.spots = await response.json();
  await loadSpot(localStorage.getItem(ACTIVE_SPOT_KEY) || state.spots[0]?.id);
} catch (error) {
  els.empty.hidden = false;
  els.empty.querySelector('h3').textContent = 'No pudimos cargar Snorkel Checklist';
  els.empty.querySelector('p').textContent = 'Comprueba tu conexión y vuelve a intentarlo.';
  console.error(error);
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
