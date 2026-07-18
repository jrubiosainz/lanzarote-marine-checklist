const STORAGE_KEY = 'lanzarote-marine-seen-v1';
const CATEGORY_ICONS = {
  'Peces': '🐟', 'Rayas y tiburones': '🦈', 'Tortugas': '🐢', 'Moluscos': '🐙',
  'Crustáceos': '🦀', 'Equinodermos': '⭐', 'Cnidarios y otros': '🪸'
};

const state = {
  species: [],
  seen: new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')),
  category: 'Todas',
  query: ''
};

const els = {
  grid: document.querySelector('#speciesGrid'), filters: document.querySelector('#filters'),
  search: document.querySelector('#searchInput'), seen: document.querySelector('#seenCount'),
  total: document.querySelector('#totalCount'), percentage: document.querySelector('#percentage'),
  bar: document.querySelector('#progressBar'), results: document.querySelector('#resultCount'),
  title: document.querySelector('#catalogTitle'), empty: document.querySelector('#emptyState'),
  template: document.querySelector('#cardTemplate'), reset: document.querySelector('#resetButton'),
  resetDialog: document.querySelector('#resetDialog'), confirmReset: document.querySelector('#confirmReset')
};

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.seen]));
}

function normalized(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function updateProgress() {
  const count = state.species.filter(item => state.seen.has(item.id)).length;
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
  requestAnimationFrame(() => card.classList.add('capture-pop'));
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
  const title = card.querySelector('h3');
  const info = card.querySelector('.species-card__info');
  const isSeen = state.seen.has(item.id);

  card.dataset.id = item.id;
  card.classList.toggle('seen', isSeen);
  card.style.setProperty('--delay', `${Math.min(index * 35, 420)}ms`);
  title.textContent = item.commonNameEs;
  card.querySelector('.latin').textContent = item.scientificName;
  card.querySelector('.habitat').textContent = item.habitat;
  card.querySelector('.category-badge').textContent = `${CATEGORY_ICONS[item.category] || '◉'} ${item.category}`;
  image.src = item.image || item.imageUrl;
  image.alt = `${item.commonNameEs} (${item.scientificName})`;
  image.addEventListener('load', () => card.classList.add('image-ready'));
  image.addEventListener('error', () => {
    image.removeAttribute('src');
    image.alt = `Imagen no disponible de ${item.commonNameEs}`;
    card.querySelector('.photo-wrap').classList.add('image-fallback');
    card.querySelector('.photo-wrap').dataset.icon = CATEGORY_ICONS[item.category] || '🌊';
  });
  info.href = item.sourceUrl || item.wikiUrl || '#';
  info.title = item.attribution ? `Foto: ${item.attribution}` : 'Fuente de la fotografía';
  toggle.setAttribute('aria-pressed', String(isSeen));
  toggle.setAttribute('aria-label', `${isSeen ? 'Quitar' : 'Marcar'} ${item.commonNameEs} como vista`);
  toggle.addEventListener('click', () => {
    const willBeSeen = !state.seen.has(item.id);
    willBeSeen ? state.seen.add(item.id) : state.seen.delete(item.id);
    card.classList.toggle('seen', willBeSeen);
    toggle.setAttribute('aria-pressed', String(willBeSeen));
    toggle.setAttribute('aria-label', `${willBeSeen ? 'Quitar' : 'Marcar'} ${item.commonNameEs} como vista`);
    save();
    updateProgress();
    celebrate(card, willBeSeen, item.commonNameEs);
  });
  return card;
}

function render() {
  const items = filteredSpecies();
  els.grid.replaceChildren(...items.map(createCard));
  els.results.textContent = `${items.length} ${items.length === 1 ? 'resultado' : 'resultados'}`;
  els.title.textContent = state.category === 'Todas' ? 'Todas las especies' : state.category;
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

els.search.addEventListener('input', event => {
  state.query = event.target.value;
  render();
});
els.reset.addEventListener('click', () => els.resetDialog.showModal());
els.confirmReset.addEventListener('click', () => {
  state.seen.clear();
  save();
  updateProgress();
  render();
});

try {
  const response = await fetch('species.json');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  state.species = await response.json();
  renderFilters();
  updateProgress();
  render();
} catch (error) {
  els.empty.hidden = false;
  els.empty.querySelector('h3').textContent = 'No pudimos cargar el catálogo';
  els.empty.querySelector('p').textContent = 'Comprueba tu conexión y vuelve a intentarlo.';
  console.error(error);
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
