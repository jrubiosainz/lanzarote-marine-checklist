const STORAGE_KEY = 'snorkel-checklist-seen-v2';
const ACTIVE_SPOT_KEY = 'snorkel-checklist-active-spot';
const CUSTOM_SPOTS_KEY = 'snorkel-checklist-custom-spots-v1';
const CUSTOM_SPECIES_KEY = 'snorkel-checklist-custom-species-v1';
const LEGACY_KEYS = ['lanzarote-marine-seen-v1', 'lanzar…n-v1'];
const CATEGORY_ICONS = {
  'Peces': '🐟', 'Rayas y tiburones': '🦈', 'Tortugas': '🐢', 'Moluscos': '🐙',
  'Crustáceos': '🦀', 'Equinodermos': '⭐', 'Cnidarios y otros': '🪸'
};
const CATEGORIES = Object.keys(CATEGORY_ICONS);
const COMPANION_STAGES = [
  { count: 0, name: 'Erizo curioso', icon: '✺', color: '#9b6ec7', message: 'Pequeñito, paciente y listo para empezar su aventura.' },
  { count: 1, name: 'Estrella exploradora', icon: '★', color: '#f2a45f', message: '¡Tu primer avistamiento le ha dado una forma nueva!' },
  { count: 3, name: 'Alevín valiente', icon: '◖', color: '#62c8d6', message: 'Ya nada entre las rocas buscando nuevos amigos.' },
  { count: 5, name: 'Pez tropical', icon: '🐠', color: '#f2a44f', message: 'Sus colores aparecen mientras crece tu colección.' },
  { count: 8, name: 'Caballito de mar', icon: '♞', color: '#e6a55d', message: 'Se agarra a las algas y vigila cada rincón.' },
  { count: 12, name: 'Pulpo ingenioso', icon: '🐙', color: '#b883ce', message: 'Curioso, flexible y cada vez más experto.' },
  { count: 18, name: 'Tortuga viajera', icon: '🐢', color: '#58b98e', message: 'Tu pequeña colección ya recorre grandes distancias.' },
  { count: 26, name: 'Manta elegante', icon: '◆', color: '#628da9', message: 'Planea silenciosa sobre el fondo del océano.' },
  { count: 36, name: 'Delfín juguetón', icon: '🐬', color: '#4f9fc2', message: 'Tu experiencia marina ya se nota desde lejos.' },
  { count: 45, name: 'Tiburón guardián', icon: '🦈', color: '#577c93', message: 'Casi has dominado este spot. Solo queda el gigante.' },
  { count: Infinity, name: 'Ballena legendaria', icon: '🐋', color: '#3d7ca5', message: '¡Has visto todo el catálogo de este spot!' }
];

function readJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    return value ?? fallback;
  } catch {
    return fallback;
  }
}
function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
function normalized(value = '') {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
function uid(prefix) {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`}`;
}
function safeUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value, location.href);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}
function countryFlag(country) {
  const key = normalized(country);
  if (key.includes('espana') || key.includes('spain')) return '🇪🇸';
  if (key.includes('mexico')) return '🇲🇽';
  if (key.includes('portugal')) return '🇵🇹';
  if (key.includes('francia') || key.includes('france')) return '🇫🇷';
  if (key.includes('italia') || key.includes('italy')) return '🇮🇹';
  return '🌍';
}
function deterministicNumber(text, salt = 0) {
  let hash = 2166136261 + salt;
  for (const char of String(text)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return Math.abs(hash >>> 0);
}

const state = {
  spots: [], species: [], activeSpot: null,
  seenBySpot: readJson(STORAGE_KEY, {}),
  customSpots: readJson(CUSTOM_SPOTS_KEY, []),
  customSpecies: readJson(CUSTOM_SPECIES_KEY, {}),
  category: 'Todas', query: '', pickingSpot: false
};
if (!state.seenBySpot || Array.isArray(state.seenBySpot)) state.seenBySpot = {};
if (!Array.isArray(state.customSpots)) state.customSpots = [];
if (!state.customSpecies || Array.isArray(state.customSpecies)) state.customSpecies = {};
for (const key of LEGACY_KEYS) {
  const legacy = readJson(key, []);
  if (Array.isArray(legacy) && legacy.length && !state.seenBySpot.lanzarote) {
    state.seenBySpot.lanzarote = legacy;
    writeJson(STORAGE_KEY, state.seenBySpot);
    break;
  }
}

const els = {
  grid: document.querySelector('#speciesGrid'), filters: document.querySelector('#filters'),
  search: document.querySelector('#searchInput'), seen: document.querySelector('#seenCount'),
  total: document.querySelector('#totalCount'), percentage: document.querySelector('#percentage'),
  bar: document.querySelector('#progressBar'), results: document.querySelector('#resultCount'),
  title: document.querySelector('#catalogTitle'), empty: document.querySelector('#emptyState'),
  template: document.querySelector('#cardTemplate'), reset: document.querySelector('#resetButton'),
  resetDialog: document.querySelector('#resetDialog'), confirmReset: document.querySelector('#confirmReset'),
  spotSelector: document.querySelector('#spotSelector'), spotName: document.querySelector('#spotName'),
  spotEyebrow: document.querySelector('#spotEyebrow'), spotDescription: document.querySelector('#spotDescription'),
  catalogArea: document.querySelector('#catalogArea'), addSpot: document.querySelector('#addSpotButton'),
  globalAquarium: document.querySelector('#globalAquariumButton'), mapHint: document.querySelector('#mapHint'),
  aquarium: document.querySelector('#aquarium'), aquariumCreatures: document.querySelector('#aquariumCreatures'),
  aquariumCount: document.querySelector('#aquariumCount'), aquariumEmpty: document.querySelector('#aquariumEmpty'),
  companion: document.querySelector('#oceanCompanion'), companionBubble: document.querySelector('#companionBubble'),
  companionCard: document.querySelector('#companionCard'), companionAnimal: document.querySelector('#companionAnimal'),
  companionLevel: document.querySelector('#companionLevel'), companionName: document.querySelector('#companionName'),
  companionMessage: document.querySelector('#companionMessage'), companionNext: document.querySelector('#companionNext'),
  companionProgress: document.querySelector('#companionProgress'), companionJourney: document.querySelector('#companionJourney'),
  closeCompanion: document.querySelector('#closeCompanion'), spotDialog: document.querySelector('#spotDialog'),
  spotForm: document.querySelector('#spotForm'), cancelSpot: document.querySelector('#cancelSpot'),
  spotCoordinates: document.querySelector('#spotCoordinatesLabel'), newSpotName: document.querySelector('#newSpotName'),
  newSpotRegion: document.querySelector('#newSpotRegion'), newSpotCountry: document.querySelector('#newSpotCountry'),
  newSpotLat: document.querySelector('#newSpotLat'), newSpotLng: document.querySelector('#newSpotLng'),
  speciesDialog: document.querySelector('#speciesDialog'), speciesForm: document.querySelector('#speciesForm'),
  cancelSpecies: document.querySelector('#cancelSpecies'), newSpeciesSpot: document.querySelector('#newSpeciesSpot'),
  newSpeciesName: document.querySelector('#newSpeciesName'), newSpeciesScientific: document.querySelector('#newSpeciesScientific'),
  newSpeciesCategory: document.querySelector('#newSpeciesCategory'), newSpeciesHabitat: document.querySelector('#newSpeciesHabitat'),
  newSpeciesImage: document.querySelector('#newSpeciesImage'), newSpeciesImageUrl: document.querySelector('#newSpeciesImageUrl'),
  newSpeciesSeen: document.querySelector('#newSpeciesSeen')
};

const baseCatalogCache = new Map();
const imageUrlCache = new Map();
let map;
let markerLayer;
let renderedCompanionStage = null;
let aquariumRenderToken = 0;

function seenSet(spotId = state.activeSpot?.id) {
  return new Set(spotId ? state.seenBySpot[spotId] || [] : []);
}
function saveSeen(set, spotId = state.activeSpot?.id) {
  if (!spotId) return;
  state.seenBySpot[spotId] = [...set];
  writeJson(STORAGE_KEY, state.seenBySpot);
}
async function baseSpeciesFor(spot) {
  if (!spot?.catalog) return [];
  if (!baseCatalogCache.has(spot.id)) {
    baseCatalogCache.set(spot.id, fetch(spot.catalog).then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    }).catch(error => {
      baseCatalogCache.delete(spot.id);
      throw error;
    }));
  }
  return baseCatalogCache.get(spot.id);
}
async function speciesFor(spot) {
  const base = await baseSpeciesFor(spot);
  return [...base, ...(state.customSpecies[spot.id] || [])];
}
function spotSpeciesCount(spot) {
  return Number(spot.speciesCount || 0) + (state.customSpecies[spot.id]?.length || 0);
}

function openImageDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('snorkel-checklist-db', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('species-images');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function storeImage(key, blob) {
  const db = await openImageDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction('species-images', 'readwrite');
    tx.objectStore('species-images').put(blob, key);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}
async function storedImage(key) {
  if (!key) return null;
  const db = await openImageDb();
  const blob = await new Promise((resolve, reject) => {
    const tx = db.transaction('species-images', 'readonly');
    const request = tx.objectStore('species-images').get(key);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return blob;
}
async function compressImage(file) {
  if (!file) return null;
  const bitmap = await createImageBitmap(file);
  const max = 720;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return new Promise(resolve => canvas.toBlob(blob => resolve(blob || file), 'image/webp', .84));
}
async function resolvedImage(item) {
  if (item.imageKey) {
    if (!imageUrlCache.has(item.imageKey)) {
      const blob = await storedImage(item.imageKey);
      if (blob) imageUrlCache.set(item.imageKey, URL.createObjectURL(blob));
    }
    return imageUrlCache.get(item.imageKey) || '';
  }
  return item.image || safeUrl(item.imageUrl) || '';
}

function updateProgress() {
  const seen = seenSet();
  const count = state.species.filter(item => seen.has(item.id)).length;
  const pct = state.species.length ? Math.round(count / state.species.length * 100) : 0;
  els.seen.textContent = count;
  els.total.textContent = state.species.length;
  els.percentage.textContent = `${pct}%`;
  els.bar.style.width = `${pct}%`;
  updateCompanion(count);
  renderAquarium();
}
function companionStageFor(count) {
  if (state.species.length && count >= state.species.length) return COMPANION_STAGES.at(-1);
  return [...COMPANION_STAGES].reverse().find(stage => Number.isFinite(stage.count) && count >= stage.count) || COMPANION_STAGES[0];
}
function updateCompanion(count) {
  if (!state.activeSpot) return;
  const stage = companionStageFor(count);
  const stageIndex = COMPANION_STAGES.indexOf(stage);
  const next = COMPANION_STAGES[stageIndex + 1];
  const nextCount = next?.count === Infinity ? state.species.length : next?.count;
  const denominator = nextCount || state.species.length || 1;
  const progress = stage === COMPANION_STAGES.at(-1) ? 100 : Math.min(100, count / denominator * 100);
  const changed = renderedCompanionStage && renderedCompanionStage !== stage.name;
  els.companion.style.setProperty('--companion-color', stage.color);
  els.companionAnimal.textContent = stage.icon;
  els.companionAnimal.dataset.stage = String(stageIndex);
  els.companionLevel.textContent = String(count);
  els.companionName.textContent = stage.name;
  els.companionMessage.textContent = stage.message;
  els.companionProgress.style.width = `${progress}%`;
  els.companionNext.textContent = next
    ? `Te faltan ${Math.max(0, nextCount - count)} para evolucionar a ${next.name}`
    : `Ballena conseguida en ${state.activeSpot.name} · ${count}/${state.species.length}`;
  els.companionBubble.setAttribute('aria-label', `${stage.name}: ${count} especies vistas. Abrir evolución.`);
  els.companionJourney.replaceChildren(...COMPANION_STAGES.map((item, index) => {
    const dot = document.createElement('span');
    dot.textContent = item.icon;
    dot.title = item.name;
    dot.className = index <= stageIndex ? 'unlocked' : '';
    if (index === stageIndex) dot.classList.add('current');
    return dot;
  }));
  if (changed) {
    els.companionBubble.classList.remove('evolve');
    void els.companionBubble.offsetWidth;
    els.companionBubble.classList.add('evolve');
    setTimeout(() => els.companionBubble.classList.remove('evolve'), 1000);
  }
  renderedCompanionStage = stage.name;
}

async function aquariumEntries() {
  const spots = state.activeSpot ? [state.activeSpot] : state.spots;
  const entries = [];
  await Promise.all(spots.map(async spot => {
    const seen = seenSet(spot.id);
    if (!seen.size) return;
    try {
      const species = spot.id === state.activeSpot?.id ? state.species : await speciesFor(spot);
      species.filter(item => seen.has(item.id)).forEach(item => entries.push({ spot, item, key: `${spot.id}:${item.id}` }));
    } catch (error) {
      console.warn(`No se pudo cargar el acuario de ${spot.name}`, error);
    }
  }));
  return entries.sort((a, b) => a.key.localeCompare(b.key));
}
async function renderAquarium() {
  const token = ++aquariumRenderToken;
  const entries = await aquariumEntries();
  if (token !== aquariumRenderToken) return;
  const totalKnown = state.activeSpot ? state.species.length : state.spots.reduce((sum, spot) => sum + spotSpeciesCount(spot), 0);
  if (!state.activeSpot) {
    const pct = totalKnown ? Math.round(entries.length / totalKnown * 100) : 0;
    els.seen.textContent = entries.length;
    els.total.textContent = totalKnown;
    els.percentage.textContent = `${pct}%`;
    els.bar.style.width = `${pct}%`;
  }
  els.aquarium.style.setProperty('--aquarium-height', `${Math.min(390, 172 + entries.length * 5)}px`);
  els.aquariumCount.textContent = `${entries.length} ${entries.length === 1 ? 'especie' : 'especies'}`;
  els.aquariumEmpty.hidden = entries.length > 0;
  const creatures = await Promise.all(entries.map(async ({ item, key }, index) => {
    const creature = document.createElement('figure');
    const hash = deterministicNumber(key);
    creature.className = `aquarium-creature${['Crustáceos', 'Equinodermos', 'Cnidarios y otros'].includes(item.category) ? ' benthic' : ''}`;
    creature.title = item.commonNameEs;
    creature.setAttribute('aria-label', item.commonNameEs);
    creature.style.setProperty('--lane', `${8 + (hash % 68)}%`);
    creature.style.setProperty('--duration', `${13 + (hash % 17)}s`);
    creature.style.setProperty('--delay', `${-(hash % 19)}s`);
    creature.style.setProperty('--size', `${50 + (hash % 45)}px`);
    creature.style.setProperty('--bob', `${2 + (hash % 8)}px`);
    if ((hash + index) % 2) creature.classList.add('reverse');
    const source = await resolvedImage(item);
    if (source) {
      const image = document.createElement('img');
      image.src = source;
      image.alt = '';
      image.decoding = 'async';
      image.addEventListener('error', () => {
        image.replaceWith(Object.assign(document.createElement('span'), { textContent: CATEGORY_ICONS[item.category] || '🐟' }));
      });
      creature.append(image);
    } else {
      const fallback = document.createElement('span');
      fallback.textContent = CATEGORY_ICONS[item.category] || '🐟';
      creature.append(fallback);
    }
    return creature;
  }));
  if (token !== aquariumRenderToken) return;
  els.aquariumCreatures.replaceChildren(...creatures);
}

function filteredSpecies() {
  const query = normalized(state.query.trim());
  return state.species.filter(item => {
    const categoryMatches = state.category === 'Todas' || item.category === state.category;
    const haystack = normalized(`${item.commonNameEs || ''} ${item.scientificName || ''} ${item.habitat || ''}`);
    return categoryMatches && (!query || haystack.includes(query));
  });
}
function celebrate(card, isSeen, name) {
  if (!isSeen) return;
  card.classList.remove('capture-pop');
  void card.offsetWidth;
  card.classList.add('capture-pop');
  setTimeout(() => card.classList.remove('capture-pop'), 650);
  navigator.vibrate?.(35);
  const toast = document.createElement('div');
  toast.className = 'capture-toast';
  const tick = document.createElement('span');
  tick.textContent = '✓';
  const copy = document.createElement('div');
  const small = document.createElement('small');
  small.textContent = 'NUEVO AVISTAMIENTO';
  const strong = document.createElement('b');
  strong.textContent = name;
  copy.append(small, strong);
  toast.append(tick, copy);
  document.body.append(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => toast.classList.remove('show'), 1900);
  setTimeout(() => toast.remove(), 2300);
}
function setCardImage(card, image, item) {
  resolvedImage(item).then(source => {
    if (!source) throw new Error('Sin imagen');
    image.src = source;
  }).catch(() => {
    image.removeAttribute('src');
    card.querySelector('.photo-wrap').classList.add('image-fallback');
    card.querySelector('.photo-wrap').dataset.icon = CATEGORY_ICONS[item.category] || '🌊';
  });
  image.alt = `${item.commonNameEs}${item.scientificName ? ` (${item.scientificName})` : ''}`;
  image.addEventListener('load', () => card.classList.add('image-ready'));
  image.addEventListener('error', () => {
    image.removeAttribute('src');
    card.querySelector('.photo-wrap').classList.add('image-fallback');
    card.querySelector('.photo-wrap').dataset.icon = CATEGORY_ICONS[item.category] || '🌊';
  });
}
function createCard(item, index) {
  const card = els.template.content.firstElementChild.cloneNode(true);
  const toggle = card.querySelector('.species-card__toggle');
  const image = card.querySelector('img');
  const info = card.querySelector('.species-card__info');
  const isSeen = seenSet().has(item.id);
  card.dataset.id = item.id;
  card.classList.toggle('seen', isSeen);
  card.style.setProperty('--delay', `${Math.min(index * 30, 360)}ms`);
  card.querySelector('h3').textContent = item.commonNameEs;
  card.querySelector('.latin').textContent = item.scientificName || 'Especie añadida por ti';
  card.querySelector('.habitat').textContent = item.habitat || 'Hábitat por descubrir';
  card.querySelector('.category-badge').textContent = `${CATEGORY_ICONS[item.category] || '◉'} ${item.category}`;
  setCardImage(card, image, item);
  const source = safeUrl(item.sourceUrl);
  if (source) {
    info.href = source;
    info.title = item.attribution ? `Foto: ${item.attribution}` : 'Fuente de la fotografía';
  } else {
    info.hidden = true;
  }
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
function createAddSpeciesCard(index) {
  const card = document.createElement('article');
  card.className = 'species-card add-species-card';
  card.style.setProperty('--delay', `${Math.min(index * 30, 360)}ms`);
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = '<span aria-hidden="true">＋</span><b>Añadir nueva especie</b><small>¿No está en la lista? Súmala a este spot</small>';
  button.addEventListener('click', openSpeciesDialog);
  card.append(button);
  return card;
}
function render() {
  if (!state.activeSpot) return;
  const items = filteredSpecies();
  els.grid.replaceChildren(...items.map(createCard), createAddSpeciesCard(items.length));
  els.results.textContent = `${items.length} ${items.length === 1 ? 'resultado' : 'resultados'} + añadir`;
  els.title.textContent = state.category === 'Todas' ? `Fauna de ${state.activeSpot.name}` : state.category;
  els.empty.hidden = items.length > 0;
}
function renderFilters() {
  const categories = ['Todas', ...new Set([...CATEGORIES, ...state.species.map(item => item.category)])];
  els.filters.replaceChildren(...categories.map(category => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `filter${category === state.category ? ' active' : ''}`;
    button.textContent = category === 'Todas' ? 'Todas' : `${CATEGORY_ICONS[category] || '◉'} ${category}`;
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
    button.className = `spot-pill${spot.id === state.activeSpot?.id ? ' active' : ''}`;
    button.setAttribute('aria-pressed', String(spot.id === state.activeSpot?.id));
    const icon = document.createElement('span');
    icon.textContent = spot.emoji || '📍';
    const copy = document.createElement('span');
    const name = document.createElement('b');
    name.textContent = spot.name;
    const detail = document.createElement('small');
    detail.textContent = `${spot.region || spot.country || 'Spot personal'} · ${spotSpeciesCount(spot)} especies`;
    copy.append(name, detail);
    button.append(icon, copy);
    button.addEventListener('click', () => {
      loadSpot(spot.id);
      if (spot.coordinates) map?.flyTo(spot.coordinates, Math.max(map.getZoom(), 7), { duration: .7 });
    });
    return button;
  }));
}
function markerIcon(spot, selected) {
  const wrapper = document.createElement('div');
  wrapper.className = `map-pin${selected ? ' selected' : ''}${spot.custom ? ' custom' : ''}`;
  const symbol = document.createElement('span');
  symbol.textContent = spot.emoji || '📍';
  wrapper.append(symbol);
  return L.divIcon({ className: 'map-pin-wrap', html: wrapper.outerHTML, iconSize: [42, 50], iconAnchor: [21, 48] });
}
function renderMapMarkers() {
  if (!markerLayer) return;
  markerLayer.clearLayers();
  state.spots.forEach(spot => {
    if (!Array.isArray(spot.coordinates) || spot.coordinates.length !== 2) return;
    const marker = L.marker(spot.coordinates, {
      icon: markerIcon(spot, spot.id === state.activeSpot?.id),
      title: `${spot.name}, ${spot.region || spot.country}`,
      alt: `Seleccionar ${spot.name}`
    });
    marker.on('click', () => loadSpot(spot.id));
    marker.bindTooltip(`${spot.name} · ${spotSpeciesCount(spot)} especies`, { direction: 'top', offset: [0, -38] });
    marker.addTo(markerLayer);
  });
}
function initMap() {
  map = L.map('spotMap', { worldCopyJump: true, minZoom: 2, maxZoom: 18, zoomControl: true }).setView([23, -20], 2);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);
  markerLayer = L.layerGroup().addTo(map);
  map.on('click', event => {
    if (!state.pickingSpot) return;
    state.pickingSpot = false;
    els.addSpot.classList.remove('active');
    els.addSpot.textContent = '＋ Añadir spot';
    document.querySelector('#spotMap').classList.remove('picking');
    els.mapHint.textContent = 'Completa los datos del punto elegido';
    els.newSpotLat.value = event.latlng.lat.toFixed(6);
    els.newSpotLng.value = event.latlng.lng.toFixed(6);
    els.spotCoordinates.textContent = `Ubicación: ${event.latlng.lat.toFixed(4)}, ${event.latlng.lng.toFixed(4)}`;
    els.spotDialog.showModal();
    setTimeout(() => els.newSpotName.focus(), 50);
  });
  renderMapMarkers();
}

async function loadSpot(id, { scroll = true } = {}) {
  const spot = state.spots.find(item => item.id === id);
  if (!spot) return;
  document.body.classList.add('spot-loading');
  try {
    state.species = await speciesFor(spot);
    state.activeSpot = spot;
    state.category = 'Todas';
    state.query = '';
    els.search.value = '';
    els.spotName.textContent = spot.name;
    els.spotEyebrow.textContent = spot.eyebrow || `SPOT MARINO · ${String(spot.country || '').toUpperCase()}`;
    els.spotDescription.textContent = spot.description || `Tu checklist personal de fauna en ${spot.name}.`;
    document.documentElement.style.setProperty('--spot-accent', spot.accent || '#67e2bd');
    localStorage.setItem(ACTIVE_SPOT_KEY, spot.id);
    els.catalogArea.hidden = false;
    els.reset.hidden = false;
    // The hero aquarium replaces the old floating companion without covering content.
    els.companion.hidden = true;
    els.globalAquarium.classList.remove('active');
    renderSpots();
    renderMapMarkers();
    renderFilters();
    updateProgress();
    render();
    if (scroll) document.querySelector('.catalog-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    els.catalogArea.hidden = false;
    els.empty.hidden = false;
    els.empty.querySelector('h3').textContent = 'No pudimos cargar este catálogo';
    els.empty.querySelector('p').textContent = 'Comprueba tu conexión y vuelve a intentarlo.';
    console.error(error);
  } finally {
    document.body.classList.remove('spot-loading');
  }
}
function showGlobalAquarium({ moveMap = false } = {}) {
  state.activeSpot = null;
  state.species = [];
  state.category = 'Todas';
  localStorage.removeItem(ACTIVE_SPOT_KEY);
  els.spotName.textContent = 'todo el mundo';
  els.spotEyebrow.textContent = 'TU COLECCIÓN · TODOS LOS OCÉANOS';
  els.spotDescription.textContent = 'Tu acuario reúne todas las especies que has encontrado. Elige un spot para explorar su fauna.';
  els.catalogArea.hidden = true;
  els.reset.hidden = true;
  els.companion.hidden = true;
  els.companionCard.hidden = true;
  els.globalAquarium.classList.add('active');
  renderSpots();
  renderMapMarkers();
  renderAquarium();
  if (moveMap) map?.flyTo([23, -20], 2, { duration: .7 });
}

function openSpeciesDialog() {
  if (!state.activeSpot) return;
  els.speciesForm.reset();
  els.newSpeciesSeen.checked = true;
  els.newSpeciesSpot.textContent = state.activeSpot.name;
  els.newSpeciesCategory.replaceChildren(...CATEGORIES.map(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = `${CATEGORY_ICONS[category]} ${category}`;
    return option;
  }));
  els.speciesDialog.showModal();
  setTimeout(() => els.newSpeciesName.focus(), 50);
}
async function submitSpecies(event) {
  event.preventDefault();
  if (!state.activeSpot) return;
  const name = els.newSpeciesName.value.trim();
  if (!name) return;
  const id = uid('custom-species');
  const file = els.newSpeciesImage.files[0];
  let imageKey = '';
  if (file) {
    imageKey = id;
    try {
      await storeImage(imageKey, await compressImage(file));
    } catch (error) {
      console.error(error);
      alert('No pudimos guardar esa imagen. La especie se añadirá con un icono marino.');
      imageKey = '';
    }
  }
  const item = {
    id,
    commonNameEs: name.slice(0, 70),
    scientificName: els.newSpeciesScientific.value.trim().slice(0, 90),
    category: CATEGORIES.includes(els.newSpeciesCategory.value) ? els.newSpeciesCategory.value : 'Peces',
    habitat: els.newSpeciesHabitat.value.trim().slice(0, 100),
    imageKey,
    imageUrl: safeUrl(els.newSpeciesImageUrl.value),
    custom: true
  };
  state.customSpecies[state.activeSpot.id] = [...(state.customSpecies[state.activeSpot.id] || []), item];
  writeJson(CUSTOM_SPECIES_KEY, state.customSpecies);
  state.species.push(item);
  if (els.newSpeciesSeen.checked) {
    const seen = seenSet();
    seen.add(id);
    saveSeen(seen);
  }
  els.speciesDialog.close();
  renderSpots();
  renderMapMarkers();
  renderFilters();
  updateProgress();
  render();
}
function toggleSpotPicker() {
  state.pickingSpot = !state.pickingSpot;
  els.addSpot.classList.toggle('active', state.pickingSpot);
  els.addSpot.textContent = state.pickingSpot ? '× Cancelar' : '＋ Añadir spot';
  els.mapHint.textContent = state.pickingSpot
    ? 'Ahora toca en el mapa el punto exacto del nuevo spot'
    : 'Toca un marcador para abrir su fauna · pellizca para hacer zoom';
  document.querySelector('#spotMap').classList.toggle('picking', state.pickingSpot);
}
async function submitSpot(event) {
  event.preventDefault();
  const lat = Number(els.newSpotLat.value);
  const lng = Number(els.newSpotLng.value);
  const name = els.newSpotName.value.trim();
  const country = els.newSpotCountry.value.trim();
  if (!name || !country || !Number.isFinite(lat) || !Number.isFinite(lng)) return;
  const spot = {
    id: uid('custom-spot'), name: name.slice(0, 60), region: els.newSpotRegion.value.trim().slice(0, 60),
    country: country.slice(0, 60), countryFlag: countryFlag(country), coordinates: [Math.max(-90, Math.min(90, lat)), Math.max(-180, Math.min(180, lng))],
    eyebrow: `SPOT PERSONAL · ${country.toUpperCase().slice(0, 40)}`,
    description: `Tu checklist personal de fauna marina en ${name}.`, speciesCount: 0, emoji: '📍', accent: '#67e2bd', custom: true
  };
  state.customSpots.push(spot);
  state.spots.push(spot);
  writeJson(CUSTOM_SPOTS_KEY, state.customSpots);
  els.spotDialog.close();
  els.spotForm.reset();
  renderSpots();
  renderMapMarkers();
  map?.flyTo(spot.coordinates, 10, { duration: .8 });
  await loadSpot(spot.id);
}

els.search.addEventListener('input', event => { state.query = event.target.value; render(); });
els.reset.addEventListener('click', () => state.activeSpot && els.resetDialog.showModal());
els.confirmReset.addEventListener('click', () => {
  saveSeen(new Set());
  updateProgress();
  render();
});
els.companionBubble.addEventListener('click', () => {
  const willOpen = els.companionCard.hidden;
  els.companionCard.hidden = !willOpen;
  els.companionBubble.setAttribute('aria-expanded', String(willOpen));
});
els.closeCompanion.addEventListener('click', () => {
  els.companionCard.hidden = true;
  els.companionBubble.setAttribute('aria-expanded', 'false');
});
els.globalAquarium.addEventListener('click', () => showGlobalAquarium({ moveMap: true }));
els.addSpot.addEventListener('click', toggleSpotPicker);
els.cancelSpot.addEventListener('click', () => { els.spotDialog.close(); els.spotForm.reset(); });
els.spotForm.addEventListener('submit', submitSpot);
els.cancelSpecies.addEventListener('click', () => els.speciesDialog.close());
els.speciesForm.addEventListener('submit', submitSpecies);
document.addEventListener('visibilitychange', () => els.aquarium.classList.toggle('paused', document.hidden));

try {
  const response = await fetch('spots.json');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const builtInSpots = await response.json();
  state.spots = [...builtInSpots, ...state.customSpots].filter(spot => Array.isArray(spot.coordinates));
  initMap();
  renderSpots();
  const savedSpot = localStorage.getItem(ACTIVE_SPOT_KEY);
  if (savedSpot && state.spots.some(spot => spot.id === savedSpot)) await loadSpot(savedSpot, { scroll: false });
  else showGlobalAquarium();
} catch (error) {
  els.empty.hidden = false;
  els.empty.querySelector('h3').textContent = 'No pudimos cargar Snorkel Checklist';
  els.empty.querySelector('p').textContent = 'Comprueba tu conexión y vuelve a intentarlo.';
  console.error(error);
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
