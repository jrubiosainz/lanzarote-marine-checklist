const LANG_KEY = 'snorkel-checklist-lang';

export const LANGUAGES = [
  { code: 'es', flag: '🇪🇸', label: 'Español' },
  { code: 'en', flag: '🇬🇧', label: 'English' },
  { code: 'it', flag: '🇮🇹', label: 'Italiano' },
  { code: 'fr', flag: '🇫🇷', label: 'Français' },
  { code: 'ja', flag: '🇯🇵', label: '日本語' }
];

const STRINGS = {
  es: {
    'app.tagline': 'Snorkel Checklist',
    'app.reset': 'Reiniciar',
    'app.resetAria': 'Borrar avistamientos',
    'hero.title': 'Tu fauna marina en',
    'hero.default': 'todo el mundo',
    'hero.eyebrow': 'TU COLECCIÓN · TODOS LOS OCÉANOS',
    'catalog.results.one': 'resultado',
    'catalog.results.many': 'resultados',
    'catalog.add': '+ añadir',
    'hero.intro': 'Tu acuario reúne todas las especies que has encontrado. Elige un spot para explorar su fauna.',
    'aquarium.aria': 'Tu acuario digital',
    'aquarium.label': 'ACUARIO DIGITAL',
    'aquarium.emptyTitle': 'Tu océano empieza aquí',
    'aquarium.emptyBody': 'Elige un spot y marca tu primer avistamiento',
    'progress.of': 'de',
    'progress.species': 'especies vistas',
    'map.eyebrow': 'MAPA DE EXPLORACIÓN',
    'map.title': '¿Dónde estás explorando?',
    'map.addSpot': '＋ Añadir spot',
    'map.global': '🌍 Ver todo mi acuario',
    'map.allCountries': '🌐 Todos los países',
    'map.searchCountry': 'Buscar país: España, Spain…',
    'map.noCountries': 'No hay países que coincidan.',
    'map.hint': 'Toca un marcador para abrir su fauna · pellizca para hacer zoom',
    'catalog.eyebrow': 'CATÁLOGO VISUAL',
    'catalog.all': 'Todas las especies',
    'catalog.search': 'Buscar especie…',
    'catalog.categories': 'Categorías',
    'catalog.emptyTitle': 'No encontramos esa especie',
    'catalog.emptyBody': 'Prueba con otro nombre o categoría.',
    'card.mark': 'Marcar como vista',
    'card.info': 'Ver ficha y fuente de la imagen',
    'lang.aria': 'Cambiar idioma',
    'footer.one': 'Guía orientativa de especies observables en cada spot. El catálogo se puede ampliar con nuevas ubicaciones.',
    'footer.two': 'Fotografías enlazadas a su ficha de Wikipedia/Wikimedia para consultar atribución y licencia.'
  },
  en: {
    'app.tagline': 'Snorkel Checklist',
    'app.reset': 'Reset',
    'app.resetAria': 'Clear sightings',
    'hero.title': 'Your marine life in',
    'hero.default': 'the whole world',
    'hero.eyebrow': 'YOUR COLLECTION · ALL OCEANS',
    'catalog.results.one': 'result',
    'catalog.results.many': 'results',
    'catalog.add': '+ add',
    'hero.intro': 'Your aquarium gathers every species you have found. Pick a spot to explore its wildlife.',
    'aquarium.aria': 'Your digital aquarium',
    'aquarium.label': 'DIGITAL AQUARIUM',
    'aquarium.emptyTitle': 'Your ocean starts here',
    'aquarium.emptyBody': 'Pick a spot and log your first sighting',
    'progress.of': 'of',
    'progress.species': 'species seen',
    'map.eyebrow': 'EXPLORATION MAP',
    'map.title': 'Where are you exploring?',
    'map.addSpot': '＋ Add spot',
    'map.global': '🌍 See my whole aquarium',
    'map.allCountries': '🌐 All countries',
    'map.searchCountry': 'Search country: Spain, España…',
    'map.noCountries': 'No matching countries.',
    'map.hint': 'Tap a marker to open its wildlife · pinch to zoom',
    'catalog.eyebrow': 'VISUAL CATALOGUE',
    'catalog.all': 'All species',
    'catalog.search': 'Search species…',
    'catalog.categories': 'Categories',
    'catalog.emptyTitle': 'We could not find that species',
    'catalog.emptyBody': 'Try another name or category.',
    'card.mark': 'Mark as seen',
    'card.info': 'View entry and image source',
    'lang.aria': 'Change language',
    'footer.one': 'Indicative guide to species observable at each spot. The catalogue can grow with new locations.',
    'footer.two': 'Photographs link to their Wikipedia/Wikimedia entry for attribution and licence.'
  },
  it: {
    'app.tagline': 'Snorkel Checklist',
    'app.reset': 'Azzera',
    'app.resetAria': 'Cancella avvistamenti',
    'hero.title': 'La tua fauna marina a',
    'hero.default': 'tutto il mondo',
    'hero.eyebrow': 'LA TUA COLLEZIONE · TUTTI GLI OCEANI',
    'catalog.results.one': 'risultato',
    'catalog.results.many': 'risultati',
    'catalog.add': '+ aggiungi',
    'hero.intro': 'Il tuo acquario raccoglie tutte le specie che hai trovato. Scegli uno spot per esplorarne la fauna.',
    'aquarium.aria': 'Il tuo acquario digitale',
    'aquarium.label': 'ACQUARIO DIGITALE',
    'aquarium.emptyTitle': 'Il tuo oceano inizia qui',
    'aquarium.emptyBody': 'Scegli uno spot e segna il primo avvistamento',
    'progress.of': 'di',
    'progress.species': 'specie viste',
    'map.eyebrow': 'MAPPA DI ESPLORAZIONE',
    'map.title': 'Dove stai esplorando?',
    'map.addSpot': '＋ Aggiungi spot',
    'map.global': '🌍 Vedi tutto il mio acquario',
    'map.allCountries': '🌐 Tutti i paesi',
    'map.searchCountry': 'Cerca paese: Italia, Spagna…',
    'map.noCountries': 'Nessun paese corrispondente.',
    'map.hint': 'Tocca un segnaposto per aprirne la fauna · pizzica per lo zoom',
    'catalog.eyebrow': 'CATALOGO VISIVO',
    'catalog.all': 'Tutte le specie',
    'catalog.search': 'Cerca specie…',
    'catalog.categories': 'Categorie',
    'catalog.emptyTitle': 'Non troviamo quella specie',
    'catalog.emptyBody': 'Prova con un altro nome o categoria.',
    'card.mark': 'Segna come vista',
    'card.info': 'Vedi scheda e fonte dell immagine',
    'lang.aria': 'Cambia lingua',
    'footer.one': 'Guida orientativa alle specie osservabili in ogni spot. Il catalogo può crescere con nuove località.',
    'footer.two': 'Le fotografie rimandano alla scheda Wikipedia/Wikimedia per attribuzione e licenza.'
  },
  fr: {
    'app.tagline': 'Snorkel Checklist',
    'app.reset': 'Réinitialiser',
    'app.resetAria': 'Effacer les observations',
    'hero.title': 'Votre faune marine à',
    'hero.default': 'le monde entier',
    'hero.eyebrow': 'VOTRE COLLECTION · TOUS LES OCÉANS',
    'catalog.results.one': 'résultat',
    'catalog.results.many': 'résultats',
    'catalog.add': '+ ajouter',
    'hero.intro': 'Votre aquarium rassemble toutes les espèces que vous avez trouvées. Choisissez un spot pour explorer sa faune.',
    'aquarium.aria': 'Votre aquarium numérique',
    'aquarium.label': 'AQUARIUM NUMÉRIQUE',
    'aquarium.emptyTitle': 'Votre océan commence ici',
    'aquarium.emptyBody': 'Choisissez un spot et notez votre première observation',
    'progress.of': 'sur',
    'progress.species': 'espèces vues',
    'map.eyebrow': "CARTE D'EXPLORATION",
    'map.title': 'Où explorez-vous ?',
    'map.addSpot': '＋ Ajouter un spot',
    'map.global': '🌍 Voir tout mon aquarium',
    'map.allCountries': '🌐 Tous les pays',
    'map.searchCountry': 'Chercher un pays : France, Espagne…',
    'map.noCountries': 'Aucun pays correspondant.',
    'map.hint': 'Touchez un marqueur pour ouvrir sa faune · pincez pour zoomer',
    'catalog.eyebrow': 'CATALOGUE VISUEL',
    'catalog.all': 'Toutes les espèces',
    'catalog.search': 'Chercher une espèce…',
    'catalog.categories': 'Catégories',
    'catalog.emptyTitle': 'Espèce introuvable',
    'catalog.emptyBody': 'Essayez un autre nom ou une autre catégorie.',
    'card.mark': 'Marquer comme vue',
    'card.info': "Voir la fiche et la source de l'image",
    'lang.aria': 'Changer de langue',
    'footer.one': 'Guide indicatif des espèces observables sur chaque spot. Le catalogue peut accueillir de nouveaux lieux.',
    'footer.two': "Les photographies renvoient à leur fiche Wikipédia/Wikimedia pour l'attribution et la licence.",
  },
  ja: {
    'app.tagline': 'Snorkel Checklist',
    'app.reset': 'リセット',
    'app.resetAria': '観察記録を消去',
    'hero.title': 'あなたの海の生き物 —',
    'hero.default': '世界じゅう',
    'hero.eyebrow': 'あなたのコレクション · すべての海',
    'catalog.results.one': '件',
    'catalog.results.many': '件',
    'catalog.add': '+ 追加',
    'hero.intro': '見つけた生き物がすべて水槽に集まります。スポットを選んで生き物を探しましょう。',
    'aquarium.aria': 'デジタル水槽',
    'aquarium.label': 'デジタル水槽',
    'aquarium.emptyTitle': 'あなたの海はここから',
    'aquarium.emptyBody': 'スポットを選んで最初の記録をつけましょう',
    'progress.of': '/',
    'progress.species': '種を観察',
    'map.eyebrow': '探索マップ',
    'map.title': 'どこを探索していますか？',
    'map.addSpot': '＋ スポットを追加',
    'map.global': '🌍 水槽をすべて見る',
    'map.allCountries': '🌐 すべての国',
    'map.searchCountry': '国を検索：スペイン、日本…',
    'map.noCountries': '一致する国がありません。',
    'map.hint': 'マーカーをタップして生き物を表示 · ピンチで拡大',
    'catalog.eyebrow': 'ビジュアル図鑑',
    'catalog.all': 'すべての種',
    'catalog.search': '種を検索…',
    'catalog.categories': 'カテゴリー',
    'catalog.emptyTitle': 'その種は見つかりません',
    'catalog.emptyBody': '別の名前かカテゴリーでお試しください。',
    'card.mark': '観察済みにする',
    'card.info': '詳細と画像の出典を見る',
    'lang.aria': '言語を変更',
    'footer.one': '各スポットで観察しうる種の目安ガイドです。新しい場所を追加できます。',
    'footer.two': '写真は出典と ライセンス確認のため Wikipedia/Wikimedia のページにリンクしています。'
  }
};

export const CATEGORY_LABELS = {
  es: {},
  en: {
    'Peces': 'Fish', 'Rayas y tiburones': 'Rays and sharks', 'Tortugas': 'Turtles',
    'Moluscos': 'Molluscs', 'Crustáceos': 'Crustaceans', 'Equinodermos': 'Echinoderms',
    'Cnidarios y otros': 'Cnidarians and others', 'Mamíferos marinos': 'Marine mammals',
    'Medusas': 'Jellyfish', 'Esponjas y tunicados': 'Sponges and tunicates',
    'Gusanos marinos': 'Marine worms', 'Algas y fanerógamas': 'Algae and seagrasses', 'Todas': 'All'
  },
  it: {
    'Peces': 'Pesci', 'Rayas y tiburones': 'Razze e squali', 'Tortugas': 'Tartarughe',
    'Moluscos': 'Molluschi', 'Crustáceos': 'Crostacei', 'Equinodermos': 'Echinodermi',
    'Cnidarios y otros': 'Cnidari e altri', 'Mamíferos marinos': 'Mammiferi marini',
    'Medusas': 'Meduse', 'Esponjas y tunicados': 'Spugne e tunicati',
    'Gusanos marinos': 'Vermi marini', 'Algas y fanerógamas': 'Alghe e fanerogame', 'Todas': 'Tutte'
  },
  fr: {
    'Peces': 'Poissons', 'Rayas y tiburones': 'Raies et requins', 'Tortugas': 'Tortues',
    'Moluscos': 'Mollusques', 'Crustáceos': 'Crustacés', 'Equinodermos': 'Échinodermes',
    'Cnidarios y otros': 'Cnidaires et autres', 'Mamíferos marinos': 'Mammifères marins',
    'Medusas': 'Méduses', 'Esponjas y tunicados': 'Éponges et tuniciers',
    'Gusanos marinos': 'Vers marins', 'Algas y fanerógamas': 'Algues et phanérogames', 'Todas': 'Toutes'
  },
  ja: {
    'Peces': '魚類', 'Rayas y tiburones': 'エイ・サメ', 'Tortugas': 'ウミガメ',
    'Moluscos': '軟体動物', 'Crustáceos': '甲殻類', 'Equinodermos': '棘皮動物',
    'Cnidarios y otros': '刺胞動物ほか', 'Mamíferos marinos': '海生哺乳類',
    'Medusas': 'クラゲ', 'Esponjas y tunicados': '海綿・ホヤ',
    'Gusanos marinos': '海生環形動物', 'Algas y fanerógamas': '藻類・海草', 'Todas': 'すべて'
  }
};

function detect() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved && STRINGS[saved]) return saved;
  } catch { /* storage bloqueado */ }
  const nav = (navigator.languages || [navigator.language || 'es'])
    .map(tag => String(tag).slice(0, 2).toLowerCase())
    .find(code => STRINGS[code]);
  return nav || 'es';
}

let current = detect();

export function lang() { return current; }
export function t(key) { return STRINGS[current]?.[key] ?? STRINGS.es[key] ?? key; }
export function category(name) { return CATEGORY_LABELS[current]?.[name] || name; }

export function setLang(code) {
  if (!STRINGS[code]) return;
  current = code;
  try { localStorage.setItem(LANG_KEY, code); } catch { /* storage bloqueado */ }
  document.documentElement.lang = code;
  applyStatic();
  document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: code } }));
}

export function applyStatic(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  root.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
}

export function mountSwitcher(host) {
  if (!host) return;
  const details = document.createElement('details');
  details.className = 'lang-switcher';
  const summary = document.createElement('summary');
  summary.setAttribute('aria-label', t('lang.aria'));
  const flag = document.createElement('span');
  flag.className = 'lang-switcher__flag';
  const caret = document.createElement('span');
  caret.setAttribute('aria-hidden', 'true');
  caret.textContent = '⌄';
  summary.append(flag, caret);
  const panel = document.createElement('div');
  panel.className = 'lang-switcher__panel';
  panel.setAttribute('role', 'listbox');

  const paint = () => {
    const active = LANGUAGES.find(l => l.code === current) || LANGUAGES[0];
    flag.textContent = active.flag;
    summary.setAttribute('aria-label', `${t('lang.aria')} (${active.label})`);
    panel.querySelectorAll('button').forEach(btn => {
      const on = btn.dataset.code === current;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', String(on));
    });
  };

  LANGUAGES.forEach(item => {
    const option = document.createElement('button');
    option.type = 'button';
    option.dataset.code = item.code;
    option.setAttribute('role', 'option');
    const f = document.createElement('span');
    f.textContent = item.flag;
    const name = document.createElement('b');
    name.textContent = item.label;
    option.append(f, name);
    option.addEventListener('click', () => {
      setLang(item.code);
      details.open = false;
      paint();
    });
    panel.append(option);
  });

  details.append(summary, panel);
  host.append(details);
  document.addEventListener('click', event => {
    if (details.open && !details.contains(event.target)) details.open = false;
  });
  paint();
  document.documentElement.lang = current;
}
