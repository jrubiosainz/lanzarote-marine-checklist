import { t, category as categoryLabel, applyStatic, mountSwitcher } from './i18n.js';

const STORAGE_KEY = 'snorkel-checklist-seen-v2';
const ACTIVE_SPOT_KEY = 'snorkel-checklist-active-spot';
const CUSTOM_SPOTS_KEY = 'snorkel-checklist-custom-spots-v1';
const CUSTOM_SPECIES_KEY = 'snorkel-checklist-custom-species-v1';
const LEGACY_KEYS = ['lanzarote-marine-seen-v1', 'lanzar…n-v1'];
const CATEGORY_ICONS = {
  'Peces': '🐟', 'Rayas y tiburones': '🦈', 'Tortugas': '🐢', 'Moluscos': '🐙',
  'Crustáceos': '🦀', 'Equinodermos': '⭐', 'Cnidarios y otros': '🪸',
  'Mamíferos marinos': '🐬', 'Medusas': '🪼', 'Esponjas y tunicados': '🧽',
  'Gusanos marinos': '🪱', 'Algas y fanerógamas': '🌿'
};
const CATEGORIES = Object.keys(CATEGORY_ICONS);
const COMPANION_STAGES = [
  { animals: 0, spots: 0, name: 'Erizo curioso', icon: '✺', color: '#9b6ec7', message: 'Listo para descubrir el primer rincón del océano.' },
  { animals: 1, spots: 1, name: 'Estrella exploradora', icon: '★', color: '#f2a45f', message: 'Tu primer avistamiento ya brilla en el mapa.' },
  { animals: 5, spots: 1, name: 'Alevín valiente', icon: '◖', color: '#62c8d6', message: 'Empieza a reconocer a sus vecinos marinos.' },
  { animals: 12, spots: 2, name: 'Pez tropical', icon: '🐠', color: '#f2a44f', message: 'Sus colores crecen al explorar aguas distintas.' },
  { animals: 25, spots: 3, name: 'Caballito viajero', icon: '♞', color: '#e6a55d', message: 'Ya conoce varios refugios bajo la superficie.' },
  { animals: 45, spots: 4, name: 'Pulpo cartógrafo', icon: '🐙', color: '#b883ce', message: 'Conecta especies, costas y escondites.' },
  { animals: 70, spots: 5, name: 'Tortuga oceánica', icon: '🐢', color: '#58b98e', message: 'Tu colección empieza a cruzar mares.' },
  { animals: 100, spots: 7, name: 'Manta navegante', icon: '◆', color: '#628da9', message: 'Planea sobre un mapa lleno de recuerdos.' },
  { animals: 140, spots: 9, name: 'Delfín naturalista', icon: '🐬', color: '#4f9fc2', message: 'Observa patrones que otros pasan por alto.' },
  { animals: 180, spots: 12, name: 'Ballena legendaria', icon: '🐋', color: '#3d7ca5', message: 'Una vida entera de océano reunida en tu bitácora.' }
];
const BADGE_GROUPS = [
  { name: 'Fauna', icon: '🐟', metric: 'animals', badges: [[1, 'Primer encuentro'], [10, 'Cardumen'], [25, 'Naturalista'], [50, 'Gran observador'], [100, 'Enciclopedia viva']] },
  { name: 'Exploración', icon: '📍', metric: 'spots', badges: [[1, 'Primera inmersión'], [3, 'Ruta costera'], [5, 'Saltamares'], [8, 'Cartógrafo oceánico'], [12, 'Vuelta al mundo']] },
  { name: 'Diversidad', icon: '◉', metric: 'categories', badges: [[3, 'Mirada curiosa'], [5, 'Ecosistemas'], [8, 'Biodiversidad'], [12, 'Árbol de la vida']] },
  { name: 'Países', icon: '🌍', metric: 'countries', badges: [[2, 'Dos orillas'], [4, 'Pasaporte azul'], [6, 'Sin fronteras']] }
];
// --- Easter egg: animal terrestre/volador secreto por spot ---
// Se desbloquea al marcar 7 especies marinas del spot. La tarjeta vive
// oculta ("Bonus Animal Misterioso") y hace un flip al desbloquearse.
const BONUS_UNLOCK_AT = 7;
const BONUS_ANIMALS = {
  'lanzarote': {
    name: 'Halcón de Eleonora', scientificName: 'Falco eleonorae', emoji: '🦅',
    habitat: 'Acantilados costeros del norte; caza al vuelo sobre el mar',
    hint: 'Algo con plumas vigila los riscos volcánicos…'
  },
  'castro-urdiales': {
    name: 'Rebeco cantábrico', scientificName: 'Rupicapra pyrenaica parva', emoji: '🐐',
    habitat: 'Roquedos y praderas de montaña del Cantábrico',
    hint: 'Algo trepa por las rocas, muy por encima de la marea…'
  },
  'cancun': {
    name: 'Coatí de nariz blanca', scientificName: 'Nasua narica', emoji: '🦝',
    habitat: 'Selva baja y manglares del Caribe mexicano',
    hint: 'Algo curiosea entre los manglares…'
  },
  'holbox': {
    name: 'Mapache boquinegro', scientificName: 'Procyon lotor', emoji: '🦝',
    habitat: 'Manglares y dunas de la isla; sale a rebuscar al atardecer',
    hint: 'Algo con antifaz merodea por la arena al anochecer…'
  },
  'aqaba-coral-beach': {
    name: 'Íbice de Nubia', scientificName: 'Capra nubiana', emoji: '🐏',
    habitat: 'Cañones y laderas áridas sobre el golfo de Aqaba',
    hint: 'Algo con cuernos curvos observa desde el desierto…'
  },
  'brijuni-verige': {
    name: 'Búho real', scientificName: 'Bubo bubo', emoji: '🦉',
    habitat: 'Pinares y ruinas romanas del archipiélago de Brijuni',
    hint: 'Algo ulula entre las ruinas cuando cae el sol…'
  },
  'kamenjak-kolombarica': {
    name: 'Chacal dorado', scientificName: 'Canis aureus', emoji: '🐺',
    habitat: 'Matorral mediterráneo y prados costeros de Istria',
    hint: 'Algo aúlla en el matorral al caer la noche…'
  },
  'kornati-lojena': {
    name: 'Halcón peregrino', scientificName: 'Falco peregrinus', emoji: '🦅',
    habitat: 'Acantilados verticales de las islas Kornati',
    hint: 'Algo se lanza en picado desde los acantilados…'
  },
  'krknjasi-blue-lagoon': {
    name: 'Tortuga mora', scientificName: 'Testudo hermanni', emoji: '🐢',
    habitat: 'Matorral seco y pinares de la isla de Drvenik',
    hint: 'Algo camina despacio, muy despacio, entre los pinos…'
  },
  'pakleni-vinogradisce': {
    name: 'Lagarto perlado dálmata', scientificName: 'Lacerta trilineata', emoji: '🦎',
    habitat: 'Muros de piedra seca y viñedos de las islas Pakleni',
    hint: 'Algo verde se escurre entre los muros del viñedo…'
  },
  'vis-stiniva': {
    name: 'Buitre leonado', scientificName: 'Gyps fulvus', emoji: '🦅',
    habitat: 'Cornisas calizas del Adriático; planea en térmicas',
    hint: 'Algo enorme planea en círculos sobre la cala…'
  },
  'mljet-odysseus-cave': {
    name: 'Mangosta india gris', scientificName: 'Urva edwardsii', emoji: '🦡',
    habitat: 'Bosques de pino carrasco de Mljet; introducida en 1910',
    hint: 'Algo rápido cruza el sendero del bosque…'
  }
};

const COUNTRY_META = {
  ES: { name: 'España', flag: '🇪🇸', aliases: ['España', 'Espana', 'Spain'] },
  MX: { name: 'México', flag: '🇲🇽', aliases: ['México', 'Mexico'] },
  JO: { name: 'Jordania', flag: '🇯🇴', aliases: ['Jordania', 'Jordan'] },
  HR: { name: 'Croacia', flag: '🇭🇷', aliases: ['Croacia', 'Croatia', 'Hrvatska'] },
  PT: { name: 'Portugal', flag: '🇵🇹', aliases: ['Portugal'] },
  FR: { name: 'Francia', flag: '🇫🇷', aliases: ['Francia', 'France'] },
  IT: { name: 'Italia', flag: '🇮🇹', aliases: ['Italia', 'Italy'] }
};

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
  return countryMeta(country)?.flag || '🌍';
}
function countryMeta(country, countryCode = '') {
  const direct = COUNTRY_META[String(countryCode).toUpperCase()];
  if (direct) return { code: String(countryCode).toUpperCase(), ...direct };
  const key = normalized(country);
  const match = Object.entries(COUNTRY_META).find(([, meta]) => meta.aliases.some(alias => normalized(alias) === key));
  return match ? { code: match[0], ...match[1] } : null;
}
function spotCountry(spot) {
  const meta = countryMeta(spot.country, spot.countryCode);
  return meta || {
    code: `other:${normalized(spot.country || 'sin-pais')}`,
    name: spot.country || 'Sin país',
    flag: spot.countryFlag || '🌍',
    aliases: [spot.country || 'Sin país']
  };
}
function deterministicNumber(text, salt = 0) {
  let hash = 2166136261 + salt;
  for (const char of String(text)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return Math.abs(hash >>> 0);
}

const state = {
  spots: [], regions: [], species: [], activeSpot: null,
  seenBySpot: readJson(STORAGE_KEY, {}),
  customSpots: readJson(CUSTOM_SPOTS_KEY, []),
  customSpecies: readJson(CUSTOM_SPECIES_KEY, {}),
  category: 'Todas', query: '', countryFilter: 'all', countryQuery: '', pickingSpot: false, pendingRegion: null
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
  catalogScope: document.querySelector('#catalogScope'),
  template: document.querySelector('#cardTemplate'), reset: document.querySelector('#resetButton'),
  resetDialog: document.querySelector('#resetDialog'), confirmReset: document.querySelector('#confirmReset'),
  spotSelector: document.querySelector('#spotSelector'), spotName: document.querySelector('#spotName'),
  spotEyebrow: document.querySelector('#spotEyebrow'), spotDescription: document.querySelector('#spotDescription'),
  catalogArea: document.querySelector('#catalogArea'), addSpot: document.querySelector('#addSpotButton'),
  globalAquarium: document.querySelector('#globalAquariumButton'), mapHint: document.querySelector('#mapHint'),
  countryFilter: document.querySelector('#countryFilter'), countryFilterLabel: document.querySelector('#countryFilterLabel'),
  countrySearch: document.querySelector('#countrySearch'), countryOptions: document.querySelector('#countryOptions'),
  countryEmpty: document.querySelector('#countryEmpty'),
  aquarium: document.querySelector('#aquarium'), aquariumCreatures: document.querySelector('#aquariumCreatures'),
  aquariumCount: document.querySelector('#aquariumCount'), aquariumEmpty: document.querySelector('#aquariumEmpty'),
  companion: document.querySelector('#oceanCompanion'), companionBubble: document.querySelector('#companionBubble'),
  companionCard: document.querySelector('#companionCard'), companionAnimal: document.querySelector('#companionAnimal'),
  companionLevel: document.querySelector('#companionLevel'), companionName: document.querySelector('#companionName'),
  companionMessage: document.querySelector('#companionMessage'), companionNext: document.querySelector('#companionNext'),
  companionProgress: document.querySelector('#companionProgress'), companionJourney: document.querySelector('#companionJourney'),
  companionStats: document.querySelector('#companionStats'), companionBadges: document.querySelector('#companionBadges'),
  companionLevels: document.querySelector('#companionLevels'),
  closeCompanion: document.querySelector('#closeCompanion'), spotDialog: document.querySelector('#spotDialog'),
  spotForm: document.querySelector('#spotForm'), cancelSpot: document.querySelector('#cancelSpot'),
  spotCoordinates: document.querySelector('#spotCoordinatesLabel'), newSpotName: document.querySelector('#newSpotName'),
  detectedRegion: document.querySelector('#detectedRegion'),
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
let companionRenderToken = 0;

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
  const cacheKey = spot.catalog;
  if (!baseCatalogCache.has(cacheKey)) {
    baseCatalogCache.set(cacheKey, fetch(spot.catalog).then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    }).catch(error => {
      baseCatalogCache.delete(cacheKey);
      throw error;
    }));
  }
  return baseCatalogCache.get(cacheKey);
}
async function speciesFor(spot) {
  const base = await baseSpeciesFor(spot);
  return [...base, ...(state.customSpecies[spot.id] || [])];
}
function spotSpeciesCount(spot) {
  return Number(spot.speciesCount || 0) + (state.customSpecies[spot.id]?.length || 0);
}
function regionForCoordinates(coordinates) {
  if (!Array.isArray(coordinates) || coordinates.length !== 2) return null;
  const [lat, lng] = coordinates.map(Number);
  return state.regions.find(region => {
    if (!Array.isArray(region.bounds) || region.bounds.length !== 2) return false;
    const [[south, west], [north, east]] = region.bounds;
    return [south, west, north, east].every(Number.isFinite) && lat >= south && lat <= north && lng >= west && lng <= east;
  }) || null;
}
function enrichSpot(rawSpot) {
  const region = state.regions.find(item => item.id === rawSpot.marineRegion) || regionForCoordinates(rawSpot.coordinates);
  const country = countryMeta(rawSpot.country, rawSpot.countryCode);
  const spot = country ? { ...rawSpot, countryCode: country.code, countryFlag: country.flag } : { ...rawSpot };
  if (!region) return spot;
  return {
    ...spot,
    marineRegion: region.id,
    marineRegionName: region.name,
    catalog: rawSpot.catalog || region.catalog,
    speciesCount: rawSpot.speciesCount || region.speciesCount,
    catalogScope: rawSpot.catalogScope || (rawSpot.catalog ? 'spot-confirmed' : region.scope),
    catalogSourceUrl: rawSpot.catalogSourceUrl || region.sourceUrl
  };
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
  refreshBonusCard();
  updateCompanion();
  renderAquarium();
}
function companionStageFor(stats) {
  return [...COMPANION_STAGES].reverse().find(stage => stats.animals >= stage.animals && stats.spots >= stage.spots) || COMPANION_STAGES[0];
}
async function globalStats() {
  const entries = await aquariumEntries({ all: true });
  return {
    animals: entries.length,
    spots: new Set(entries.map(entry => entry.spot.id)).size,
    categories: new Set(entries.map(entry => entry.item.category)).size,
    countries: new Set(entries.map(entry => entry.spot.countryCode || normalized(entry.spot.country))).size
  };
}
function statChip(icon, value, label) {
  const chip = document.createElement('span');
  const strong = document.createElement('strong');
  strong.textContent = `${icon} ${value}`;
  const small = document.createElement('small');
  small.textContent = label;
  chip.append(strong, small);
  return chip;
}
async function updateCompanion() {
  const token = ++companionRenderToken;
  const stats = await globalStats();
  if (token !== companionRenderToken) return;
  const stage = companionStageFor(stats);
  const stageIndex = COMPANION_STAGES.indexOf(stage);
  const next = COMPANION_STAGES[stageIndex + 1];
  const progress = next ? Math.min(100, stats.animals / next.animals * 100, stats.spots / next.spots * 100) : 100;
  const changed = renderedCompanionStage && renderedCompanionStage !== stage.name;
  els.companion.style.setProperty('--companion-color', stage.color);
  els.companion.hidden = false;
  els.companionAnimal.textContent = stage.icon;
  els.companionAnimal.dataset.stage = String(stageIndex);
  els.companionLevel.textContent = `N${stageIndex + 1}`;
  els.companionName.textContent = stage.name;
  els.companionMessage.textContent = stage.message;
  els.companionProgress.style.width = `${progress}%`;
  const requirements = next ? [
    Math.max(0, next.animals - stats.animals) ? `${Math.max(0, next.animals - stats.animals)} animales` : '',
    Math.max(0, next.spots - stats.spots) ? `${Math.max(0, next.spots - stats.spots)} spots` : ''
  ].filter(Boolean) : [];
  els.companionNext.textContent = next
    ? `Para ${next.name}: ${requirements.length ? `faltan ${requirements.join(' y ')}` : 'requisitos completados'}`
    : '¡Nivel máximo conseguido en tu aventura global!';
  els.companionBubble.setAttribute('aria-label', `${stage.name}, nivel ${stageIndex + 1}: ${stats.animals} animales en ${stats.spots} spots. Abrir logros.`);
  els.companionStats.replaceChildren(
    statChip('🐟', stats.animals, 'animales'), statChip('📍', stats.spots, 'spots'),
    statChip('◉', stats.categories, 'categorías'), statChip('🌍', stats.countries, 'países')
  );
  els.companionJourney.replaceChildren(...COMPANION_STAGES.map((item, index) => {
    const dot = document.createElement('span');
    dot.textContent = item.icon;
    dot.title = item.name;
    dot.className = index <= stageIndex ? 'unlocked' : '';
    if (index === stageIndex) dot.classList.add('current');
    return dot;
  }));
  els.companionBadges.replaceChildren(...BADGE_GROUPS.map(group => {
    const section = document.createElement('section');
    const title = document.createElement('h3');
    title.textContent = `${group.icon} ${group.name}`;
    const list = document.createElement('div');
    list.className = 'badge-list';
    group.badges.forEach(([required, name]) => {
      const badge = document.createElement('span');
      const unlocked = stats[group.metric] >= required;
      badge.className = unlocked ? 'unlocked' : '';
      badge.title = `${name}: ${required} ${group.name.toLowerCase()}`;
      badge.textContent = `${unlocked ? '✓' : '○'} ${name}`;
      list.append(badge);
    });
    section.append(title, list);
    return section;
  }));
  els.companionLevels.replaceChildren(...COMPANION_STAGES.map((item, index) => {
    const row = document.createElement('tr');
    if (index === stageIndex) row.className = 'current';
    const level = document.createElement('th');
    level.scope = 'row';
    level.textContent = `${item.icon} N${index + 1}`;
    const name = document.createElement('td');
    name.textContent = item.name;
    const requirement = document.createElement('td');
    requirement.textContent = `${item.animals} animales · ${item.spots} spots`;
    row.append(level, name, requirement);
    return row;
  }));
  if (changed) {
    els.companionBubble.classList.remove('evolve');
    void els.companionBubble.offsetWidth;
    els.companionBubble.classList.add('evolve');
    setTimeout(() => els.companionBubble.classList.remove('evolve'), 1000);
  }
  renderedCompanionStage = stage.name;
}

async function aquariumEntries({ all = false } = {}) {
  const spots = all || !state.activeSpot ? state.spots : [state.activeSpot];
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
function aquariumProfile(item) {
  const category = item.category || '';
  const name = normalized(`${item.commonNameEs || ''} ${item.scientificName || ''}`);
  const habitat = normalized(item.habitat || '');
  const text = `${name} ${habitat}`;
  const has = (...terms) => terms.some(term => text.includes(normalized(term)));
  let motion = 'swim';
  let zone = 'mid';

  if (['Cnidarios y otros', 'Esponjas y tunicados', 'Algas y fanerógamas'].includes(category)) {
    motion = 'sessile';
    zone = 'floor';
  } else if (category === 'Equinodermos') {
    motion = 'minimal';
    zone = 'floor';
  } else if (category === 'Crustáceos') {
    motion = 'crawl';
    zone = 'floor';
  } else if (category === 'Gusanos marinos') {
    motion = 'minimal';
    zone = 'floor';
  } else if (category === 'Moluscos' && has('pulpo')) {
    motion = 'crawl';
    zone = 'floor';
  } else if (category === 'Moluscos' && !has('calamar', 'sepia', 'sepiola', 'choco')) {
    motion = 'minimal';
    zone = 'floor';
  } else if (category === 'Medusas') {
    motion = 'drift';
    zone = 'high';
  } else if (category === 'Mamíferos marinos') {
    zone = 'high';
  } else if (has('raya', 'chucho', 'angelote', 'torpedo', 'gobio', 'blenio', 'caballito', 'morena', 'congrio', 'rascacio', 'escorpora', 'pez lagarto')) {
    zone = 'low';
  } else if (has('aguas abiertas', 'pelagico', 'pelágico', 'superficie', 'cardumen', 'banco sobre')) {
    zone = 'high';
  } else if (has('fondos arenosos', 'fondo arenoso', 'pegado al fondo')) {
    zone = 'low';
  }

  const rarityText = normalized(item.rarity || item.frequency || item.abundance || '');
  let rarity = 'common';
  if (['rare', 'raro', 'muy raro', 'scarce', 'escaso'].some(value => rarityText.includes(value))
    || has('tiburon ballena', 'tiburón ballena', 'manta oceanica', 'manta oceánica', 'visitante pelagico', 'visitante pelágico', 'estacional', 'llegada variable')) {
    rarity = 'rare';
  } else if (['uncommon', 'poco comun', 'poco común', 'ocasional'].some(value => rarityText.includes(normalized(value)))
    || has('delfin', 'delfín', 'tiburon', 'tiburón', 'raya', 'tortuga', 'pulpo', 'sepia', 'calamar', 'mas visible de noche', 'más visible de noche')) {
    rarity = 'uncommon';
  }

  const explicit = item.aquarium || {};
  if (['sessile', 'minimal', 'crawl', 'drift', 'swim'].includes(explicit.motion)) motion = explicit.motion;
  if (['floor', 'low', 'mid', 'high'].includes(explicit.zone)) zone = explicit.zone;
  if (['common', 'uncommon', 'rare'].includes(explicit.rarity)) rarity = explicit.rarity;
  return { motion, zone, rarity };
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
  els.aquariumCount.textContent = `${entries.length} ${t('progress.species')}`;
  els.aquariumEmpty.hidden = entries.length > 0;
  const creatures = await Promise.all(entries.map(async ({ item, key }, index) => {
    const creature = document.createElement('figure');
    const hash = deterministicNumber(key);
    const profile = aquariumProfile(item);
    creature.className = `aquarium-creature motion-${profile.motion} zone-${profile.zone} rarity-${profile.rarity}`;
    if (profile.motion === 'crawl') creature.classList.add('benthic');
    creature.title = item.commonNameEs;
    creature.setAttribute('aria-label', item.commonNameEs);
    creature.dataset.motion = profile.motion;
    creature.dataset.zone = profile.zone;
    creature.dataset.rarity = profile.rarity;
    const lane = profile.zone === 'high' ? 7 + (hash % 20) : profile.zone === 'low' ? 62 + (hash % 14) : 30 + (hash % 28);
    const baseDuration = 13 + (hash % 17);
    const rarityMultiplier = profile.rarity === 'rare' ? 2.5 : profile.rarity === 'uncommon' ? 1.45 : 1;
    creature.style.setProperty('--lane', `${lane}%`);
    creature.style.setProperty('--anchor', `${3 + (hash % 88)}%`);
    creature.style.setProperty('--bottom', `${2 + (hash % 10)}px`);
    creature.style.setProperty('--duration', `${(baseDuration * rarityMultiplier).toFixed(1)}s`);
    creature.style.setProperty('--delay', `${-(hash % 19)}s`);
    creature.style.setProperty('--size', `${50 + (hash % 45)}px`);
    creature.style.setProperty('--bob', `${profile.motion === 'drift' ? 8 + (hash % 8) : 2 + (hash % 8)}px`);
    if (!['sessile', 'minimal'].includes(profile.motion) && (hash + index) % 2) creature.classList.add('reverse');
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
function imageCandidates(item) {
  return [item.image, safeUrl(item.imageUrl)].filter(Boolean);
}
function setCardImage(card, image, item) {
  const wrap = card.querySelector('.photo-wrap');
  const showFallback = () => {
    image.removeAttribute('src');
    wrap.classList.add('image-fallback');
    wrap.dataset.icon = CATEGORY_ICONS[item.category] || '🌊';
  };
  const clearFallback = () => wrap.classList.remove('image-fallback');
  image.alt = `${item.commonNameEs}${item.scientificName ? ` (${item.scientificName})` : ''}`;
  image.addEventListener('load', () => { clearFallback(); card.classList.add('image-ready'); });

  resolvedImage(item).then(source => {
    if (item.imageKey) {
      if (!source) throw new Error('Sin imagen');
      image.addEventListener('error', showFallback, { once: true });
      image.src = source;
      return;
    }
    const sources = imageCandidates(item);
    if (!sources.length) throw new Error('Sin imagen');
    let index = 0;
    let retried = false;
    image.addEventListener('error', () => {
      // Un fallo de red no debe quemar la tarjeta para siempre: probamos el
      // siguiente candidato y, si se agotan, reintentamos una vez con cache-bust.
      if (index + 1 < sources.length) {
        index += 1;
        image.src = sources[index];
        return;
      }
      if (!retried) {
        retried = true;
        index = 0;
        setTimeout(() => { image.src = `${sources[0]}${sources[0].includes('?') ? '&' : '?'}r=${Date.now()}`; }, 1200);
        return;
      }
      showFallback();
    });
    image.src = sources[0];
  }).catch(showFallback);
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
  card.querySelector('.category-badge').textContent = `${CATEGORY_ICONS[item.category] || '◉'} ${categoryLabel(item.category)}`;
  const presence = card.querySelector('.presence-badge');
  if (item.presence === 'regional-probable') {
    presence.hidden = false;
    presence.textContent = 'POSIBLE EN LA REGIÓN';
    presence.title = 'Presencia regional compatible; no confirma una observación en este punto exacto';
  }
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
function bonusAnimalFor(spot) {
  return spot ? BONUS_ANIMALS[spot.id] || null : null;
}
function bonusId(spot) {
  return `bonus-${spot.id}`;
}
function marineSeenCount() {
  const seen = seenSet();
  return state.species.filter(item => seen.has(item.id)).length;
}
function createBonusCard(index) {
  const spot = state.activeSpot;
  const animal = bonusAnimalFor(spot);
  if (!animal) return null;
  const id = bonusId(spot);
  const seen = seenSet();
  const isSeen = seen.has(id);
  const unlocked = isSeen || marineSeenCount() >= BONUS_UNLOCK_AT;

  const card = document.createElement('article');
  card.className = 'species-card bonus-card';
  card.dataset.bonus = spot.id;
  card.style.setProperty('--delay', `${Math.min(index * 30, 360)}ms`);
  card.classList.toggle('unlocked', unlocked);
  card.classList.toggle('seen', isSeen);

  const flip = document.createElement('div');
  flip.className = 'bonus-card__flip';

  // Cara oculta
  const back = document.createElement('div');
  back.className = 'bonus-card__face bonus-card__back';
  const qm = document.createElement('span');
  qm.className = 'bonus-card__mark';
  qm.textContent = '?';
  const backTitle = document.createElement('b');
  backTitle.textContent = 'Bonus Animal Misterioso';
  const backHint = document.createElement('small');
  const remaining = Math.max(0, BONUS_UNLOCK_AT - marineSeenCount());
  backHint.textContent = remaining
    ? `Marca ${remaining} ${remaining === 1 ? 'especie más' : 'especies más'} para revelarlo`
    : animal.hint;
  back.append(qm, backTitle, backHint);

  // Cara revelada
  const front = document.createElement('div');
  front.className = 'bonus-card__face bonus-card__front';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'species-card__toggle';
  const wrap = document.createElement('div');
  wrap.className = 'photo-wrap bonus-card__photo';
  const glyph = document.createElement('span');
  glyph.className = 'bonus-card__emoji';
  glyph.textContent = animal.emoji;
  const tick = document.createElement('span');
  tick.className = 'seen-tick';
  tick.setAttribute('aria-hidden', 'true');
  tick.innerHTML = '<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg>';
  const badge = document.createElement('span');
  badge.className = 'category-badge bonus-card__badge';
  badge.textContent = '✦ BONUS TERRESTRE';
  wrap.append(glyph, tick, badge);
  const body = document.createElement('div');
  body.className = 'species-card__body';
  const h3 = document.createElement('h3');
  h3.textContent = animal.name;
  const latin = document.createElement('p');
  latin.className = 'latin';
  latin.textContent = animal.scientificName;
  const habitat = document.createElement('p');
  habitat.className = 'habitat';
  habitat.textContent = animal.habitat;
  const mark = document.createElement('span');
  mark.className = 'mark-label';
  mark.innerHTML = '<i></i><b>Marcar como visto</b>';
  body.append(h3, latin, habitat, mark);
  toggle.append(wrap, body);
  front.append(toggle);

  flip.append(back, front);
  card.append(flip);

  toggle.setAttribute('aria-pressed', String(isSeen));
  toggle.setAttribute('aria-label', `${isSeen ? 'Quitar' : 'Marcar'} ${animal.name} como visto`);
  toggle.addEventListener('click', () => {
    if (!card.classList.contains('unlocked')) return;
    const current = seenSet();
    const willBeSeen = !current.has(id);
    willBeSeen ? current.add(id) : current.delete(id);
    saveSeen(current);
    card.classList.toggle('seen', willBeSeen);
    toggle.setAttribute('aria-pressed', String(willBeSeen));
    toggle.setAttribute('aria-label', `${willBeSeen ? 'Quitar' : 'Marcar'} ${animal.name} como visto`);
    celebrate(card, willBeSeen, animal.name);
  });
  return card;
}
function refreshBonusCard() {
  const spot = state.activeSpot;
  const animal = bonusAnimalFor(spot);
  if (!animal) return;
  const card = els.grid.querySelector('.bonus-card');
  if (!card) return;
  const wasUnlocked = card.classList.contains('unlocked');
  const count = marineSeenCount();
  const unlocked = seenSet().has(bonusId(spot)) || count >= BONUS_UNLOCK_AT;
  const hint = card.querySelector('.bonus-card__back small');
  if (hint) {
    const remaining = Math.max(0, BONUS_UNLOCK_AT - count);
    hint.textContent = remaining
      ? `Marca ${remaining} ${remaining === 1 ? 'especie más' : 'especies más'} para revelarlo`
      : animal.hint;
  }
  if (unlocked === wasUnlocked) return;
  card.classList.toggle('unlocked', unlocked);
  if (!unlocked) return;
  // Primera revelación: flip + aviso.
  card.classList.add('revealing');
  navigator.vibrate?.([25, 60, 40]);
  setTimeout(() => card.classList.remove('revealing'), 1500);
  const toast = document.createElement('div');
  toast.className = 'capture-toast bonus-toast show';
  toast.innerHTML = `<span>${animal.emoji}</span><div><small>BONUS DESBLOQUEADO</small><b>${animal.name}</b></div>`;
  document.body.append(toast);
  setTimeout(() => toast.classList.remove('show'), 2600);
  setTimeout(() => toast.remove(), 3000);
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
  const extras = [createBonusCard(items.length), createAddSpeciesCard(items.length + 1)].filter(Boolean);
  els.grid.replaceChildren(...items.map(createCard), ...extras);
  els.results.textContent = `${items.length} ${items.length === 1 ? t('catalog.results.one') : t('catalog.results.many')} ${t('catalog.add')}`;
  els.title.textContent = state.category === 'Todas'
    ? (state.activeSpot ? `${state.activeSpot.name}` : t('catalog.all'))
    : categoryLabel(state.category);
  els.empty.hidden = items.length > 0;
}
function renderFilters() {
  const categories = ['Todas', ...new Set([...CATEGORIES, ...state.species.map(item => item.category)])];
  els.filters.replaceChildren(...categories.map(category => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `filter${category === state.category ? ' active' : ''}`;
    button.textContent = category === 'Todas' ? categoryLabel('Todas') : `${CATEGORY_ICONS[category] || '◉'} ${categoryLabel(category)}`;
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
  els.spotSelector.replaceChildren(...visibleSpots().map(spot => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `spot-pill${spot.id === state.activeSpot?.id ? ' active' : ''}`;
    button.setAttribute('aria-pressed', String(spot.id === state.activeSpot?.id));
    const icon = document.createElement('span');
    icon.className = 'spot-pill__icon';
    const symbol = document.createElement('span');
    symbol.textContent = spot.emoji || '📍';
    const flag = document.createElement('span');
    flag.className = 'spot-pill__flag';
    flag.textContent = spotCountry(spot).flag;
    icon.append(symbol, flag);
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
function countryGroups() {
  const groups = new Map();
  state.spots.forEach(spot => {
    const country = spotCountry(spot);
    const current = groups.get(country.code) || { ...country, count: 0 };
    current.count += 1;
    groups.set(country.code, current);
  });
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}
function visibleSpots() {
  return state.countryFilter === 'all' ? state.spots : state.spots.filter(spot => spotCountry(spot).code === state.countryFilter);
}
function renderCountryFilter() {
  const selected = countryGroups().find(country => country.code === state.countryFilter);
  els.countryFilterLabel.textContent = selected ? `${selected.flag} ${selected.name} · ${selected.count}` : `🌐 Todos los países · ${state.spots.length}`;
  const query = normalized(state.countryQuery);
  const countries = countryGroups().filter(country => !query || [country.name, ...country.aliases].some(alias => normalized(alias).includes(query)));
  const allButton = document.createElement('button');
  allButton.type = 'button';
  allButton.className = `country-option${state.countryFilter === 'all' ? ' active' : ''}`;
  allButton.setAttribute('role', 'option');
  allButton.setAttribute('aria-selected', String(state.countryFilter === 'all'));
  allButton.innerHTML = `<span>🌐</span><b>Todos los países</b><small>${state.spots.length} spots</small>`;
  allButton.addEventListener('click', () => applyCountryFilter('all'));
  const buttons = countries.map(country => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `country-option${state.countryFilter === country.code ? ' active' : ''}`;
    button.setAttribute('role', 'option');
    button.setAttribute('aria-selected', String(state.countryFilter === country.code));
    const flag = document.createElement('span');
    flag.textContent = country.flag;
    const name = document.createElement('b');
    name.textContent = country.name;
    const count = document.createElement('small');
    count.textContent = `${country.count} ${country.count === 1 ? 'spot' : 'spots'}`;
    button.append(flag, name, count);
    button.addEventListener('click', () => applyCountryFilter(country.code));
    return button;
  });
  els.countryOptions.replaceChildren(allButton, ...buttons);
  els.countryEmpty.hidden = countries.length > 0 || !query;
}
function fitVisibleSpots() {
  const coordinates = visibleSpots().map(spot => spot.coordinates).filter(value => Array.isArray(value) && value.length === 2);
  if (!map || !coordinates.length) return;
  if (coordinates.length === 1) map.flyTo(coordinates[0], 7, { duration: .7 });
  else map.flyToBounds(L.latLngBounds(coordinates), { padding: [42, 42], maxZoom: 7, duration: .7 });
}
function applyCountryFilter(countryCode) {
  state.countryFilter = countryCode;
  state.countryQuery = '';
  els.countrySearch.value = '';
  els.countryFilter.open = false;
  if (state.activeSpot && !visibleSpots().some(spot => spot.id === state.activeSpot.id)) showGlobalAquarium();
  renderCountryFilter();
  renderSpots();
  renderMapMarkers();
  fitVisibleSpots();
}
function markerIcon(spot, selected) {
  const wrapper = document.createElement('div');
  wrapper.className = `map-pin${selected ? ' selected' : ''}${spot.custom ? ' custom' : ''}`;
  const symbol = document.createElement('span');
  symbol.textContent = spot.emoji || '📍';
  const flag = document.createElement('small');
  flag.textContent = spotCountry(spot).flag;
  wrapper.append(symbol, flag);
  return L.divIcon({ className: 'map-pin-wrap', html: wrapper.outerHTML, iconSize: [42, 50], iconAnchor: [21, 48] });
}
function renderMapMarkers() {
  if (!markerLayer) return;
  markerLayer.clearLayers();
  visibleSpots().forEach(spot => {
    if (!Array.isArray(spot.coordinates) || spot.coordinates.length !== 2) return;
    const marker = L.marker(spot.coordinates, {
      icon: markerIcon(spot, spot.id === state.activeSpot?.id),
      title: `${spot.name}, ${spot.region || spot.country}`,
      alt: `Seleccionar ${spot.name}`
    });
    marker.on('click', () => loadSpot(spot.id));
    marker.bindTooltip(`${spotCountry(spot).flag} ${spot.name} · ${spotSpeciesCount(spot)} especies`, { direction: 'top', offset: [0, -38] });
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
    state.pendingRegion = regionForCoordinates([event.latlng.lat, event.latlng.lng]);
    els.detectedRegion.className = `detected-region${state.pendingRegion ? ' matched' : ''}`;
    els.detectedRegion.textContent = state.pendingRegion
      ? `✓ Región marina detectada: ${state.pendingRegion.name}. Aplicaremos automáticamente su catálogo orientativo de ${state.pendingRegion.speciesCount} especies.`
      : '○ Esta zona todavía no tiene catálogo regional. El spot se creará vacío y podrás añadir su fauna manualmente.';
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
    const regional = spot.catalogScope === 'regional-probable';
    els.catalogScope.hidden = !regional;
    els.catalogScope.textContent = regional ? `◌ Catálogo regional orientativo · ${spot.marineRegionName || 'zona marina'}` : '';
    els.catalogScope.title = regional ? 'Estas especies están documentadas en la región y son compatibles con sus hábitats, pero no todas están confirmadas en este spot.' : '';
    document.documentElement.style.setProperty('--spot-accent', spot.accent || '#67e2bd');
    localStorage.setItem(ACTIVE_SPOT_KEY, spot.id);
    els.catalogArea.hidden = false;
    els.reset.hidden = false;
    els.companion.hidden = false;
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
  els.spotName.textContent = t('hero.default');
  els.spotEyebrow.textContent = t('hero.eyebrow');
  els.spotDescription.textContent = t('hero.intro');
  els.catalogArea.hidden = true;
  els.reset.hidden = true;
  els.companion.hidden = false;
  els.companionCard.hidden = true;
  els.globalAquarium.classList.add('active');
  renderSpots();
  renderMapMarkers();
  renderAquarium();
  updateCompanion();
  if (moveMap) state.countryFilter === 'all' ? map?.flyTo([23, -20], 2, { duration: .7 }) : fitVisibleSpots();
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
  els.addSpot.textContent = state.pickingSpot ? '× Cancelar' : t('map.addSpot');
  els.mapHint.textContent = state.pickingSpot
    ? 'Ahora toca en el mapa el punto exacto del nuevo spot'
    : t('map.hint');
  document.querySelector('#spotMap').classList.toggle('picking', state.pickingSpot);
}
async function submitSpot(event) {
  event.preventDefault();
  const lat = Number(els.newSpotLat.value);
  const lng = Number(els.newSpotLng.value);
  const name = els.newSpotName.value.trim();
  const country = els.newSpotCountry.value.trim();
  if (!name || !country || !Number.isFinite(lat) || !Number.isFinite(lng)) return;
  const spot = enrichSpot({
    id: uid('custom-spot'), name: name.slice(0, 60), region: els.newSpotRegion.value.trim().slice(0, 60),
    country: country.slice(0, 60), countryCode: countryMeta(country)?.code || '', countryFlag: countryFlag(country), coordinates: [Math.max(-90, Math.min(90, lat)), Math.max(-180, Math.min(180, lng))],
    eyebrow: `SPOT PERSONAL · ${country.toUpperCase().slice(0, 40)}`,
    description: state.pendingRegion
      ? `Fauna posible de ${state.pendingRegion.name}, heredada automáticamente para tu spot ${name}.`
      : `Tu checklist personal de fauna marina en ${name}.`,
    speciesCount: 0, emoji: '📍', accent: '#67e2bd', custom: true
  });
  state.customSpots.push(spot);
  state.spots.push(spot);
  state.countryFilter = spotCountry(spot).code;
  writeJson(CUSTOM_SPOTS_KEY, state.customSpots);
  els.spotDialog.close();
  els.spotForm.reset();
  state.pendingRegion = null;
  renderCountryFilter();
  renderSpots();
  renderMapMarkers();
  map?.flyTo(spot.coordinates, 10, { duration: .8 });
  await loadSpot(spot.id);
}

mountSwitcher(document.querySelector('#langSwitcher'));
applyStatic();
document.addEventListener('langchange', () => {
  applyStatic();
  if (!state.activeSpot) {
    els.spotName.textContent = t('hero.default');
    els.spotEyebrow.textContent = t('hero.eyebrow');
    els.spotDescription.textContent = t('hero.intro');
  }
  renderFilters();
  renderSpots?.();
  updateProgress();
  render();
});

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
els.countrySearch.addEventListener('input', event => { state.countryQuery = event.target.value; renderCountryFilter(); });
els.countryFilter.addEventListener('toggle', () => { if (els.countryFilter.open) setTimeout(() => els.countrySearch.focus(), 0); });
els.addSpot.addEventListener('click', toggleSpotPicker);
els.cancelSpot.addEventListener('click', () => { els.spotDialog.close(); els.spotForm.reset(); state.pendingRegion = null; });
els.spotForm.addEventListener('submit', submitSpot);
els.cancelSpecies.addEventListener('click', () => els.speciesDialog.close());
els.speciesForm.addEventListener('submit', submitSpecies);
document.addEventListener('visibilitychange', () => els.aquarium.classList.toggle('paused', document.hidden));

try {
  const [spotsResponse, regionsResponse] = await Promise.all([fetch('spots.json'), fetch('regions.json')]);
  if (!spotsResponse.ok || !regionsResponse.ok) throw new Error(`HTTP ${spotsResponse.status}/${regionsResponse.status}`);
  state.regions = await regionsResponse.json();
  const builtInSpots = await spotsResponse.json();
  state.customSpots = state.customSpots.map(enrichSpot);
  writeJson(CUSTOM_SPOTS_KEY, state.customSpots);
  state.spots = [...builtInSpots, ...state.customSpots].filter(spot => Array.isArray(spot.coordinates)).map(enrichSpot);
  initMap();
  renderCountryFilter();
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

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(registration => {
    registration.update().catch(() => {});
    // Si entra un service worker nuevo, recargamos una sola vez para que la pestaña
    // deje de servir la version anterior de index.html/app.js.
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloading) return;
      reloading = true;
      location.reload();
    });
  }).catch(() => {});
  // Limpieza de registros huerfanos del nombre antiguo del repo.
  navigator.serviceWorker.getRegistrations?.().then(list => {
    list.forEach(registration => {
      if (!registration.scope.includes('/snorkel-checklist/')) registration.unregister().catch(() => {});
    });
  }).catch(() => {});
}
