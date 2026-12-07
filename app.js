'use strict';
{
/* ---------- utilitaires ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad3 = n => String(n).padStart(3, '0');
const store = {
  get(k, d) { try { const v = localStorage.getItem('cq.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) {
    if (SYNC_KEYS.has(k) && !Sy.applying) syncTrack(k, v);
    try { localStorage.setItem('cq.' + k, JSON.stringify(v)); } catch {}
    if (SYNC_KEYS.has(k) && !Sy.applying) syncSoon();
  }
};
/* ---------- synchronisation (état) ---------- */
const SYNC_KEYS = new Set(['favs', 'notes', 'marks', 'last', 'khatms', 'read', 'settings', 'tb', 'dk']);
const SYNC_SET = ['reciter', 'rate', 'chain', 'pmethod']; // réglages partagés ; l'affichage reste propre à chaque appareil
const Sy = { applying: false, timer: null, busy: false, again: false, err: '' };
function syncTrack(k, v) {
  // marque les suppressions (pour qu'elles se propagent) et horodate les changements
  if (k === 'favs' || k === 'notes' || k === 'marks') {
    const old = store.get(k, {}) || {}, tomb = store.get('tomb', {}), now = Date.now();
    let ch = false;
    for (const x in old) if (!(x in v)) { tomb[k + '|' + x] = now; ch = true; }
    if (ch) localStorage.setItem('cq.tomb', JSON.stringify(tomb));
  } else if (k === 'read') { if (!v) localStorage.setItem('cq.rs', JSON.stringify(Date.now())); }
  else if (k === 'last' || k === 'tb') { if (v) v.u = Date.now(); }
  else if (k === 'settings') { const old = store.get('settings', {}) || {}; if (SYNC_SET.some(f => old[f] !== v[f])) v.su = Date.now(); }
}
const ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>',
  prev: '<path d="M18 6l-8 6 8 6zM6 6v12"/>',
  next: '<path d="M6 6l8 6-8 6zM18 6v12"/>',
  chain: '<path d="M4 7h12l-3-3M20 17H8l3 3"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  heartF: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/>',
  note: '<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
  more: '<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7c1.8 0 3.4-.5 4.7-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  mosque: '<path d="M4 21V11M20 21V11M3 21h18M7 21v-6a5 5 0 0 1 10 0v6M12 4c-2 1.5-4 3-4 5h8c0-2-2-3.5-4-5zM12 2v2M4 11l0-3M20 11V8"/>',
  bed: '<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5M7 12a1.5 1.5 0 1 0 0-.01"/>',
  sunrise: '<path d="M17 18a5 5 0 0 0-10 0M12 9V2M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1M8 6l4-4 4 4"/>',
  beads: '<circle cx="12" cy="4" r="1.8"/><circle cx="17.2" cy="6.2" r="1.8"/><circle cx="19.5" cy="11.5" r="1.8"/><circle cx="17.2" cy="16.8" r="1.8"/><circle cx="6.8" cy="6.2" r="1.8"/><circle cx="4.5" cy="11.5" r="1.8"/><circle cx="6.8" cy="16.8" r="1.8"/><path d="M12 19v3M10.5 22h3"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21a2 2 0 0 1 2-2h13v2H6"/><path d="M9 8h6"/>',
  home: '<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"/>',
  heartS: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="currentColor" stroke="none"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
  sunset: '<path d="M17 18a5 5 0 0 0-10 0M12 10V3M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1M16 6l-4 4-4-4"/>',
  star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
  drop: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
  plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  hands: '<path d="M8 21v-4l-3-4V7a1.5 1.5 0 0 1 3 0v4M16 21v-4l3-4V7a1.5 1.5 0 0 0-3 0v4M8 11l2 2v8M16 11l-2 2v8"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  quote: '<path d="M7 7h4v4c0 3-1.5 5-4 6M14 7h4v4c0 3-1.5 5-4 6"/>',
  scale: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  guide: '<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5c-3-.5-6 0-8 1.5zM12 6v14.5"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  mark: '<path d="M6 3h12v18l-6-4.5L6 21z"/>',
  markF: '<path d="M6 3h12v18l-6-4.5L6 21z" fill="currentColor"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const arNum = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const fmtBytes = b => b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' Mo' : Math.round(b / 1024) + ' Ko';

/* ---------- récitateurs ---------- */
const RECITERS = {
  alafasy:  { name: 'Mishary Rashid Alafasy',     ea: 'Alafasy_128kbps',                 inet: 'ar.alafasy' , qdc: /afasy/i },
  basit:    { name: 'Abdul Basit (murattal)',     ea: 'Abdul_Basit_Murattal_192kbps',    inet: 'ar.abdulbasitmurattal' , qdc: /bas[ei]t/i },
  sudais:   { name: 'Abdurrahman As-Sudais',      ea: 'Abdurrahmaan_As-Sudais_192kbps',  inet: 'ar.abdurrahmaansudais' , qdc: /sudais/i },
  husary:   { name: 'Mahmoud Khalil Al-Husary',   ea: 'Husary_128kbps',                  inet: 'ar.husary' , qdc: /husa?ry|husari/i },
  minshawi: { name: 'Mohamed Siddiq Al-Minshawi', ea: 'Minshawy_Murattal_128kbps',       inet: 'ar.minshawi' , qdc: /minsh?aw/i },
  dosari:   { name: 'Yasser Al-Dosari',           ea: 'Yasser_Ad-Dussary_128kbps',       inet: null , qdc: /dos+ar|dus+ar|daws?ar/i }
};
// récitateur seulement disponible en sourate complète (affiché s'il existe sur Quran.com)
RECITERS.idris = { name: 'Ibrahim Idris', ea: null, inet: null, qdc: /ibrahim\s+idris|ibi\s+idris/i, onlyFull: true };
const urlEA = (r, s, v) => `https://everyayah.com/data/${RECITERS[r].ea}/${pad3(s)}${pad3(v)}.mp3`;
const urlIN = (r, s, v) => `https://cdn.islamic.network/quran/audio/128/${RECITERS[r].inet}/${G(s, v)}.mp3`;

/* ---------- état ---------- */
const DEF = { theme: 'auto', ar: 30, fr: 17, trs: 15, fAr: 'Amiri Quran', fTr: 'Crimson Pro', fFr: 'Lora', cAr: 'auto', cTr: 'auto', cFr: 'auto', translit: false, trans: true, dkTr: true, dkFr: true, reciter: 'alafasy', chain: true, rate: 1 };
let S = Object.assign({}, DEF, store.get('settings', {}));
if (!RECITERS[S.reciter]) S.reciter = DEF.reciter;
let favs = store.get('favs', {});      // "s:v" -> timestamp
let notes = store.get('notes', {});    // "s:v" -> {t, d}
let marks = store.get('marks', {});    // sourate -> {v, t} (un signet par sourate)
let last = store.get('last', null);    // {s, v}
let khatms = store.get('khatms', 0);
let read = new Uint8Array(780);
try { const b = store.get('read', ''); if (b) { const r = atob(b); for (let i = 0; i < r.length && i < 780; i++) read[i] = r.charCodeAt(i); } } catch {}
let META = null, SUR = [], JUZ = [], RUB = [];
const cache = new Map();
let homeTab = store.get('tab', 'sourates');

const G = (s, v) => SUR[s - 1].g + v;              // numéro global 1..6236
const isRead = g => (read[(g - 1) >> 3] >> ((g - 1) & 7)) & 1;
let saveReadT;
function markRead(g) {
  if (isRead(g)) return;
  read[(g - 1) >> 3] |= 1 << ((g - 1) & 7);
  clearTimeout(saveReadT);
  saveReadT = setTimeout(() => { let s = ''; for (const b of read) s += String.fromCharCode(b); store.set('read', btoa(s)); }, 600);
}
const countRead = (a, b) => { let n = 0; for (let g = a; g <= b; g++) n += isRead(g); return n; };
const totalRead = () => countRead(1, 6236);
const juzRange = j => [JUZ[j - 1][2], j < 30 ? JUZ[j][2] - 1 : 6236];
const posOf = g => { let j = 1; while (j < 30 && JUZ[j][2] <= g) j++; let q = 1; while (q < 240 && RUB[q][2] <= g) q++; return { juz: j, rub: q }; };
const rubLabel = q => { const h = Math.ceil(q / 4), f = (q - 1) % 4; return 'Hizb ' + h + (f ? ' ' + ['', '¼', '½', '¾'][f] : ''); };

/* ---------- typographie : polices, tailles, couleurs ---------- */
const FONTS = {
  ar: ['Amiri Quran', 'Amiri', 'Scheherazade New', 'Noto Naskh Arabic', 'Lateef'],
  tr: ['Crimson Pro', 'EB Garamond', 'Cormorant Garamond', 'Noto Serif', 'Nunito', 'Quicksand', 'Noto Sans'],
  fr: ['Lora', 'Crimson Pro', 'EB Garamond', 'Cormorant Garamond', 'Noto Serif', 'Nunito', 'Quicksand', 'Noto Sans', 'Atkinson Hyperlegible']
};
const COLORS = { vert: ['#1f6b52', '#7fd3ae'], rose: ['#c94f72', '#f59ab4'], encre: ['#173b31', '#fbe8ee'], prune: ['#6d2f5a', '#e3a6d0'], nuit: ['#1d3a6b', '#9fc0ef'], or: ['#9a6b12', '#e6c27a'], gris: ['#5f6b68', '#b9c4c0'] };
const COLNAMES = { auto: 'Par défaut', vert: 'Vert', rose: 'Rose', encre: 'Encre', prune: 'Prune', nuit: 'Bleu nuit', or: 'Or', gris: 'Gris' };
const TXT = {
  ar: { t: 'Texte arabe', f: 'fAr', c: 'cAr', size: 'ar', min: 22, max: 52, sample: 'ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ', cls: 'ar', lang: 'ar', def: 'var(--ink)' },
  tr: { t: 'Phonétique', f: 'fTr', c: 'cTr', size: 'trs', min: 12, max: 26, sample: "Alḥamdu lillāhi Rabbil 'aalameen", cls: 'tr', lang: 'fr', def: 'var(--green)' },
  fr: { t: 'Traduction', f: 'fFr', c: 'cFr', size: 'fr', min: 14, max: 26, sample: "Louange à Allah, Seigneur de l'univers.", cls: 'fr', lang: 'fr', def: 'var(--ink)' }
};
const fontCss = f => `"${f}"`;
function colorOf(k, dark) { const v = S[TXT[k].c]; if (!v || v === 'auto') return null; if (v[0] === '#') return v; return COLORS[v] ? COLORS[v][dark ? 1 : 0] : null; }
function textBlock(k) {
  const T = TXT[k], cur = S[T.c] || 'auto', dark = document.documentElement.dataset.theme === 'dark';
  return `<div class="sec">${T.t}</div>
  <div class="card set txtset" data-k="${k}">
    <div><p class="${T.cls} prev" lang="${T.lang}"${k === 'ar' ? ' dir="rtl"' : ''}>${esc(T.sample)}</p></div>
    <div><div class="lbl">Police</div><div class="fchips">${FONTS[k].map(f => `<button class="fchip" data-font="${k}" data-v="${esc(f)}" aria-pressed="${S[T.f] === f}" style="font-family:${fontCss(f)}">${k === 'ar' ? 'بِسۡمِ ٱللَّهِ' : 'Aa'}<small>${esc(f)}</small></button>`).join('')}</div></div>
    <div><label class="lbl" for="rs-${k}">Taille <small id="vs-${k}">${S[T.size]} px</small></label>
      <input id="rs-${k}" data-size="${k}" type="range" min="${T.min}" max="${T.max}" step="1" value="${S[T.size]}"></div>
    <div><div class="lbl">Couleur</div><div class="swatches">
      ${['auto', ...Object.keys(COLORS)].map(c => `<button class="sw-c ${c === 'auto' ? 'auto' : ''}" data-col="${k}" data-v="${c}" aria-pressed="${cur === c}" aria-label="${COLNAMES[c]}" title="${COLNAMES[c]}" style="--c:${c === 'auto' ? T.def : COLORS[c][dark ? 1 : 0]}"></button>`).join('')}
      <label class="sw-c pick" aria-pressed="${cur[0] === '#'}" title="Couleur personnalisée" style="--c:${cur[0] === '#' ? cur : 'conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red)'}"><input type="color" data-colpick="${k}" value="${cur[0] === '#' ? cur : '#c94f72'}" aria-label="Couleur personnalisée"></label>
    </div></div>
  </div>`;
}
function applyTypo(dark) {
  const st = document.documentElement.style;
  st.setProperty('--f-ar', fontCss(S.fAr)); st.setProperty('--f-tr', fontCss(S.fTr)); st.setProperty('--f-fr', fontCss(S.fFr));
  st.setProperty('--trs', S.trs + 'px');
  for (const k of ['ar', 'tr', 'fr']) { const c = colorOf(k, dark); if (c) st.setProperty('--c-' + k, c); else st.removeProperty('--c-' + k); }
}
function applySettings() {
  let t = S.theme;
  if (t === 'auto') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
  document.documentElement.style.setProperty('--ar', S.ar + 'px');
  document.documentElement.style.setProperty('--fr', S.fr + 'px');
  applyTypo(t === 'dark');
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = t === 'dark' ? '#122b24' : '#1f5c4a';
}
const saveS = () => { store.set('settings', S); applySettings(); };
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applySettings);

async function loadSurah(n) {
  if (cache.has(n)) return cache.get(n);
  const r = await fetch(`data/s/${n}.json`);
  const d = await r.json();
  cache.set(n, d);
  return d;
}

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

/* ---------- audio : stockage hors ligne (IndexedDB) ---------- */
let dbp;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    const r = indexedDB.open('coran-audio', 2);
    r.onupgradeneeded = () => {
      const d = r.result;
      for (const n of ['clips', 'surahs', 'full']) if (!d.objectStoreNames.contains(n)) d.createObjectStore(n);
    };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function idb(store, mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const tx = d.transaction(store, mode), st = tx.objectStore(store);
    const r = fn(st);
    tx.oncomplete = () => res(r && 'result' in r ? r.result : undefined);
    tx.onerror = () => rej(tx.error);
  });
}
const clipGet = (r, s, v) => idb('clips', 'readonly', st => st.get(`${r}/${s}/${v}`)).catch(() => null);
const fullGet = (r, s) => idb('full', 'readonly', st => st.get(`${r}/${s}`)).catch(() => null);
async function downloadedList() {
  try {
    const d = await db();
    return await new Promise(res => {
      const out = [], tx = d.transaction('surahs'), c = tx.objectStore('surahs').openCursor();
      c.onsuccess = () => { const cur = c.result; if (cur) { out.push(Object.assign({ key: cur.key }, cur.value)); cur.continue(); } else res(out); };
      c.onerror = () => res([]);
    });
  } catch { return []; }
}
const isDownloaded = async (r, s) => !!(await idb('surahs', 'readonly', st => st.get(`${r}/${s}`)).catch(() => null));

/* ---------- sourates complètes (Quran.com) : audio d'un seul tenant + minutage des versets ---------- */
const QDC = 'https://api.qurancdn.com/api/qdc/audio/reciters';
let qdcMap = store.get('qdcmap', null), qdcP = null;
function qdcResolve() {
  if (qdcMap) return Promise.resolve(qdcMap);
  if (!qdcP) qdcP = fetch(QDC).then(r => r.json()).then(j => {
    const list = j.reciters || [], map = {};
    for (const [k, rc] of Object.entries(RECITERS)) {
      const cand = list.filter(x => rc.qdc.test(`${x.name} ${x.translated_name?.name || ''}`));
      const pick = cand.find(x => /murattal/i.test(JSON.stringify(x)) && !/mujawwad|muallim|teach/i.test(JSON.stringify(x))) || cand[0];
      if (pick) map[k] = pick.id;
    }
    qdcMap = map; store.set('qdcmap', map); return map;
  }).catch(() => { qdcP = null; return {}; });
  return qdcP;
}
const fullMem = new Map();
async function fullInfo(r, s) {
  const k = `${r}/${s}`;
  if (fullMem.has(k)) return fullMem.get(k);
  const saved = await fullGet(r, s);
  if (saved) { const o = { url: URL.createObjectURL(saved.blob), tim: saved.tim, local: true }; fullMem.set(k, o); return o; }
  const map = await qdcResolve(); if (map[r] == null) return null;
  try {
    const j = await (await fetch(`${QDC}/${map[r]}/audio_files?chapter=${s}&segments=true`)).json();
    const af = (j.audio_files || [])[0];
    const vt = af && af.verse_timings;
    if (!af || !vt || vt.length !== SUR[s - 1].v) return null;
    const o = { url: af.audio_url, tim: vt.map(t => [t.timestamp_from / 1000, t.timestamp_to / 1000]) };
    fullMem.set(k, o); return o;
  } catch { return null; }
}

let dlState = null; // {s, r, done, total}
async function fetchClip(r, s, v) {
  for (const u of [RECITERS[r].ea && urlEA(r, s, v), RECITERS[r].inet && urlIN(r, s, v)].filter(Boolean)) {
    try { const res = await fetch(u, { mode: 'cors' }); if (res.ok) return await res.blob(); } catch {}
  }
  throw new Error('fetch');
}
async function downloadSurah(s) {
  if (dlState) return toast('Un téléchargement est déjà en cours');
  const r = S.reciter, n = SUR[s - 1].v;
  dlState = { s, r, done: 0, total: 1 }; refreshDl();
  // 1) sourate complète (lecture fluide hors ligne)
  try {
    const info = await fullInfo(r, s);
    if (info && !info.local) {
      dlState.label = '…'; refreshDl();
      const res = await fetch(info.url, { mode: 'cors' });
      if (!res.ok) throw 0;
      const blob = await res.blob();
      await idb('full', 'readwrite', st => st.put({ blob, tim: info.tim }, `${r}/${s}`));
      await idb('surahs', 'readwrite', st => st.put({ bytes: blob.size, d: Date.now(), kind: 'full' }, `${r}/${s}`));
      fullMem.delete(`${r}/${s}`);
      dlState = null; toast('Audio disponible hors ligne'); try { navigator.storage?.persist?.(); } catch {}
      return refreshDl();
    }
  } catch {}
  // 2) repli : un fichier par verset
  if (!RECITERS[r].ea) { dlState = null; refreshDl(); return toast('Téléchargement impossible pour ce récitateur'); }
  dlState = { s, r, done: 0, total: n }; refreshDl();
  let bytes = 0, failed = 0, next = 1;
  const worker = async () => {
    while (next <= n) {
      const v = next++;
      try {
        const ex = await clipGet(r, s, v);
        const b = ex || await fetchClip(r, s, v);
        if (!ex) await idb('clips', 'readwrite', st => st.put(b, `${r}/${s}/${v}`));
        bytes += b.size;
      } catch { failed++; }
      dlState.done++; refreshDl();
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  dlState = null;
  if (failed) { toast(`Échec pour ${failed} verset(s). Vérifie ta connexion et réessaie.`); }
  else { await idb('surahs', 'readwrite', st => st.put({ bytes, d: Date.now(), kind: 'clips' }, `${r}/${s}`)); toast('Audio disponible hors ligne'); }
  try { navigator.storage?.persist?.(); } catch {}
  refreshDl();
}
async function deleteDownload(r, s) {
  const n = SUR[s - 1].v;
  await idb('clips', 'readwrite', st => { for (let v = 1; v <= n; v++) st.delete(`${r}/${s}/${v}`); });
  await idb('full', 'readwrite', st => st.delete(`${r}/${s}`));
  await idb('surahs', 'readwrite', st => st.delete(`${r}/${s}`));
  const m = fullMem.get(`${r}/${s}`); if (m?.local) URL.revokeObjectURL(m.url); fullMem.delete(`${r}/${s}`);
}
async function refreshDl() {
  const b = $('#dlbtn'); if (!b) return;
  const s = +b.dataset.s;
  if (dlState && dlState.s === s) { b.innerHTML = `${ic('dl')} ${dlState.total > 1 ? dlState.done + '/' + dlState.total : 'Téléchargement…'}`; b.disabled = true; return; }
  b.disabled = false;
  b.innerHTML = (await isDownloaded(S.reciter, s)) ? `${ic('check')} Audio hors ligne` : `${ic('dl')} Télécharger l'audio`;
}

/* ---------- lecteur audio ---------- */
const audio = new Audio();
audio.preload = 'auto';
// iOS : « déverrouille » l'élément audio au premier toucher pour autoriser les lectures suivantes
const SILENT = (() => { const n = 800, b = new Uint8Array(44 + n), d = new DataView(b.buffer);
  const w = (o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
  w(0, 'RIFF'); d.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
  d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); w(36, 'data'); d.setUint32(40, n, true); b.fill(128, 44);
  let s = ''; for (const x of b) s += String.fromCharCode(x); return 'data:audio/wav;base64,' + btoa(s); })();
const RATES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const rateLbl = r => String(r).replace('.', ',') + '×';
function applyRate() { const r = S.rate || 1; audio.defaultPlaybackRate = r; if (audio.playbackRate !== r) audio.playbackRate = r; }
['loadedmetadata', 'play', 'playing'].forEach(ev => audio.addEventListener(ev, applyRate));
function setRate(r) { S.rate = r; saveS(); applyRate(); renderPlayer(); const rb = $('#ratebtn'); if (rb) rb.textContent = rateLbl(r); }
function rateSheet() {
  sheet(`<h3>Vitesse de lecture</h3><div class="sub">S'applique au verset seul comme à la sourate enchaînée.</div>
  <div class="rates">${RATES.map(r => `<button class="pill" data-rate="${r}" aria-pressed="${(S.rate || 1) === r}">${rateLbl(r)}</button>`).join('')}</div>`);
}
let unlocked = false;
document.addEventListener('pointerdown', () => {
  if (unlocked) return; unlocked = true;
  if (!audio.src) { audio.src = SILENT; audio.play().then(() => audio.pause()).catch(() => { unlocked = false; }); }
}, true);

// mode 'full' = fichier de la sourate entière + minutage ; mode 'verse' = un fichier par verset
const P = { s: 0, v: 0, chain: true, on: false, url: null, mode: 'verse', tim: null, src: '', endAt: null };
let tick = null;
function setSrc(url) {
  return new Promise(res => {
    if (P.src === url && audio.readyState >= 1) return res();
    P.src = url; audio.src = url;
    let done = false;
    const ok = () => { if (done) return; done = true; audio.removeEventListener('loadedmetadata', ok); res(); };
    audio.addEventListener('loadedmetadata', ok);
    setTimeout(ok, 10000);
  });
}
async function playFull(s, v, info, endAt) {
  P.mode = 'full'; P.tim = info.tim; P.endAt = endAt;
  await setSrc(info.url);
  if (P.s !== s || P.v !== v) return;
  try { audio.currentTime = info.tim[v - 1][0]; } catch {}
  await audio.play();
}
async function playVerse(s, v, chain) {
  P.s = s; P.v = v; P.chain = chain; P.on = true;
  highlight(); renderPlayer(); mediaSession();
  const r = S.reciter;
  try {
    // écoute continue : sourate complète, sans coupure entre les versets
    const info = (chain || !RECITERS[r].ea) ? await fullInfo(r, s) : (await fullGet(r, s) ? await fullInfo(r, s) : null);
    if (info) return await playFull(s, v, info, chain ? null : info.tim[v - 1][1]);
    // sinon : fichier du verset seul
    P.mode = 'verse'; P.tim = null; P.endAt = null;
    if (!RECITERS[r].ea) throw new Error('none');
    const b = await clipGet(r, s, v);
    if (P.url) { URL.revokeObjectURL(P.url); P.url = null; }
    let url = urlEA(r, s, v);
    if (b) { P.url = URL.createObjectURL(b); url = P.url; }
    await setSrc(url);
    if (P.s !== s || P.v !== v) return;
    await audio.play();
  } catch (e) {
    if (e && e.name === 'NotAllowedError') toast('Touche à nouveau le bouton pour lancer la lecture');
    else if (e && e.name !== 'AbortError') { toast(navigator.onLine ? 'Audio indisponible' : 'Hors ligne : télécharge l’audio de la sourate'); P.on = false; renderPlayer(); highlight(); }
  }
}
function stopAudio() { audio.pause(); P.on = false; highlight(); renderPlayer(); }
function onTick() {
  if (P.mode !== 'full' || !P.on || !P.tim || audio.paused) return;
  const t = audio.currentTime, tim = P.tim;
  if (P.endAt != null && t >= P.endAt - 0.03) { audio.pause(); markRead(G(P.s, P.v)); P.on = false; highlight(); renderPlayer(); return; }
  let i = P.v - 1;
  while (i < tim.length - 1 && t >= tim[i][1]) i++;
  while (i > 0 && t < tim[i][0]) i--;
  if (i + 1 !== P.v) {
    if (!P.chain) { audio.pause(); markRead(G(P.s, P.v)); P.on = false; highlight(); renderPlayer(); return; }
    if (i + 1 > P.v) markRead(G(P.s, P.v));
    P.v = i + 1; highlight(); renderPlayer(); mediaSession();
  }
}
audio.addEventListener('playing', () => { clearInterval(tick); tick = setInterval(onTick, 60); });
audio.addEventListener('pause', () => clearInterval(tick));
audio.addEventListener('ended', () => {
  clearInterval(tick);
  if (!P.on || !P.s) return;
  markRead(G(P.s, P.v));
  if (P.mode === 'verse' && P.chain && P.v < SUR[P.s - 1].v) playVerse(P.s, P.v + 1, true);
  else { P.on = false; highlight(); renderPlayer(); }
});
audio.addEventListener('error', () => {
  if (!P.on || audio.src === SILENT) return;
  // la sourate complète ne charge pas : on repasse au verset par verset
  if (P.mode === 'full' && !fullMem.get(`${S.reciter}/${P.s}`)?.local && RECITERS[S.reciter].ea) {
    fullMem.set(`${S.reciter}/${P.s}`, null);
    P.mode = 'verse'; const { s, v, chain } = P; P.src = '';
    return playVerseClip(s, v, chain);
  }
  toast(navigator.onLine ? 'Audio introuvable' : 'Hors ligne : télécharge l’audio de la sourate pour l’écouter');
  P.on = false; renderPlayer(); highlight();
});
async function playVerseClip(s, v, chain) {
  P.s = s; P.v = v; P.chain = chain; P.on = true; P.mode = 'verse'; P.tim = null; P.endAt = null;
  const b = await clipGet(S.reciter, s, v);
  if (P.url) { URL.revokeObjectURL(P.url); P.url = null; }
  let url = urlEA(S.reciter, s, v);
  if (b) { P.url = URL.createObjectURL(b); url = P.url; }
  await setSrc(url);
  audio.play().catch(() => {});
  highlight(); renderPlayer();
}
audio.addEventListener('play', renderPlayer);
audio.addEventListener('pause', renderPlayer);
function highlight() {
  document.querySelectorAll('.ayah.playing').forEach(e => e.classList.remove('playing'));
  if (!P.on || cur.s !== P.s) return;
  const el = document.getElementById('a' + P.v);
  if (el) { el.classList.add('playing'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
}
function mediaSession() {
  if (!('mediaSession' in navigator)) return;
  const su = SUR[P.s - 1];
  try {
    navigator.mediaSession.metadata = new MediaMetadata({ title: `${su.name} · verset ${P.v}`, artist: RECITERS[S.reciter].name, album: 'Coran',
      artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
    navigator.mediaSession.setActionHandler('play', () => audio.play());
    navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    navigator.mediaSession.setActionHandler('nexttrack', () => step(1));
    navigator.mediaSession.setActionHandler('previoustrack', () => step(-1));
  } catch {}
}
function step(d) {
  const v = P.v + d;
  if (v < 1 || v > SUR[P.s - 1].v) return;
  if (P.mode === 'full' && P.tim) {
    P.v = v; P.on = true;
    if (P.endAt != null) P.endAt = P.tim[v - 1][1];
    try { audio.currentTime = P.tim[v - 1][0]; } catch {}
    if (audio.paused) audio.play().catch(() => {});
    highlight(); renderPlayer(); mediaSession();
  } else playVerse(P.s, v, P.chain);
}
function renderPlayer() {
  const el = $('#player');
  if (!P.s || (!P.on && audio.paused && !P.keep)) { el.hidden = true; document.body.classList.remove('hasp'); return; }
  el.hidden = false;
  const su = SUR[P.s - 1];
  el.innerHTML = `<div class="row">
    <div class="info"><b>${esc(su.name)} · ${P.v}</b><span>${esc(RECITERS[S.reciter].name)}</span></div>
    <button class="ibtn ${P.chain ? 'on' : ''}" data-a="pchain" aria-label="Enchaîner les versets" aria-pressed="${P.chain}">${ic('chain')}</button>
    <button class="ibtn" data-a="pprev" aria-label="Verset précédent">${ic('prev')}</button>
    <button class="ibtn pp" data-a="ppp" aria-label="${audio.paused ? 'Lecture' : 'Pause'}">${ic(audio.paused ? 'play' : 'pause')}</button>
    <button class="ibtn" data-a="pnext" aria-label="Verset suivant">${ic('next')}</button>
    <button class="ibtn rate" data-a="prate" aria-label="Vitesse de lecture">${rateLbl(S.rate || 1)}</button>
    <button class="ibtn" data-a="pclose" aria-label="Fermer le lecteur">${ic('close')}</button></div>`;
}
$('#player').addEventListener('click', e => {
  const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
  if (a === 'ppp') { if (audio.paused) { if (P.on) audio.play(); else playVerse(P.s, P.v, P.chain); } else audio.pause(); }
  if (a === 'pnext') step(1);
  if (a === 'pprev') step(-1);
  if (a === 'prate') rateSheet();
  if (a === 'pchain') { P.chain = !P.chain; S.chain = P.chain; saveS(); renderPlayer(); }
  if (a === 'pclose') { audio.pause(); P.on = false; P.s = 0; renderPlayer(); highlight(); }
});

/* ---------- routeur ---------- */
let cur = { view: '', s: 0 };
let io = null;
function route() {
  if (io) { io.disconnect(); io = null; }
  const h = location.hash.slice(1).split('/').filter(Boolean);
  window.scrollTo(0, 0);
  renderNav(null);
  if (h[0] === 's') return renderReader(+h[1] || 1, +h[2] || 0);
  if (h[0] === 'reglages') return renderSettings();
  if (h[0] === 'recherche') return renderSearch();
  if (h[0] === 'dhikr') return h[1] ? renderDhikrCat(h[1]) : renderDhikr();
  if (h[0] === 'tasbih') return renderTasbih();
  if (h[0] === 'qibla') return renderQibla();
  if (h[0] === 'priere') return renderPrayer();
  if (h[0] === 'guide') return h[1] ? renderGuideSection(h[1], h[2]) : renderGuide();
  renderHome();
}
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };

/* ---------- accueil ---------- */
function ring(p, size = 84) {
  const r = size / 2 - 6, c = 2 * Math.PI * r;
  return `<svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface2)" stroke-width="8"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--pink)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c * p} ${c}"/></svg>`;
}
function renderHome() {
  cur = { view: 'home', s: 0 }; renderNav('');
  const tr = totalRead(), p = tr / 6236;
  const juzDone = JUZ.filter((_, i) => { const [a, b] = juzRange(i + 1); return countRead(a, b) === b - a + 1; }).length;
  const ls = last && SUR[last.s - 1];
  $('#app').innerHTML = `
  <header class="top zel"><div class="row">
    <h1>Coran<small>${khatms ? `Khatm n°${khatms + 1} en cours` : 'Lecture et récitation'}</small></h1>
    <button class="ibtn" data-a="search" aria-label="Rechercher">${ic('search')}</button>
    <button class="ibtn" data-a="settings" aria-label="Réglages">${ic('gear')}</button>
  </div></header>
  <main>
    ${ls ? `<div class="card hero"><div><div class="k">Reprendre la lecture</div><div class="t">${esc(ls.name)}</div>
      <div class="s">${esc(ls.fr)} · verset ${last.v}</div></div>
      <button class="btn" data-a="resume">${ic('play')} Reprendre</button></div>`
      : `<div class="card hero"><div><div class="k">Bienvenue</div><div class="t">Commence par Al-Faatiha</div><div class="s">Ta position sera mémorisée automatiquement.</div></div>
      <button class="btn" data-go="s/1">Lire</button></div>`}
    ${marksHTML()}
    <div class="card khatm">
      <div class="ring">${ring(p)}<div><b>${Math.floor(p * 100)}%</b><small>khatm</small></div></div>
      <div class="txt"><b>${tr.toLocaleString('fr-FR')} versets lus sur 6 236</b><span>${juzDone} juz terminé${juzDone > 1 ? 's' : ''} sur 30</span></div>
      ${tr === 6236 ? `<button class="btn small" data-a="newkhatm">Nouveau khatm</button>` : ''}
    </div>
    <div class="tabs" role="tablist">
      ${[['sourates', 'Sourates'], ['juz', 'Juz'], ['favoris', 'Favoris'], ['notes', 'Notes']].map(([k, l]) =>
        `<button role="tab" data-tab="${k}" aria-selected="${homeTab === k}">${l}</button>`).join('')}
    </div>
    <div id="tabc"></div>
  </main>`;
  renderTab();
}
function marksHTML() {
  const L = Object.entries(marks).map(([s, m]) => ({ s: +s, ...m })).sort((a, b) => b.t - a.t);
  if (!L.length) return '';
  return `<div class="sec">Mes signets</div><div class="marks">${L.map(m => `<div class="mk">
    <button class="mk-go" data-go="s/${m.s}/${m.v}"><span class="mk-i">${ic('markF')}</span>
      <span><b>${esc(SUR[m.s - 1].name)}</b><small>Verset ${m.v} / ${SUR[m.s - 1].v}</small></span></button>
    <button class="mk-x" data-a="mdel" data-s="${m.s}" aria-label="Supprimer le signet ${esc(SUR[m.s - 1].name)}">${ic('close')}</button></div>`).join('')}</div>`;
}
function renderTab() {
  const el = $('#tabc'); if (!el) return;
  if (homeTab === 'sourates') {
    el.innerHTML = `<div class="list">${SUR.map(s => {
      const rd = countRead(s.g + 1, s.g + s.v);
      return `<button class="item" data-go="s/${s.n}"><span class="star"><span>${s.n}</span></span>
      <span class="mid"><span class="n1">${esc(s.name)}</span><br><span class="n2">${esc(s.fr)} · ${s.v} versets · ${s.rev}</span>
      ${rd ? `<span class="mini"><i style="width:${(rd / s.v * 100).toFixed(1)}%"></i></span>` : ''}</span>
      <span class="arn" lang="ar">${esc(s.ar)}</span></button>`;
    }).join('')}</div>`;
  } else if (homeTab === 'juz') {
    el.innerHTML = `<div class="list">${JUZ.map((j, i) => {
      const [a, b] = juzRange(i + 1), rd = countRead(a, b), su = SUR[j[0] - 1];
      const chips = [];
      for (let q = i * 8 + 1; q <= i * 8 + 8; q++) {
        const f = (q - 1) % 4;
        chips.push(`<button class="${f ? '' : 'h'}" data-q="${q}" aria-label="${rubLabel(q)}">${f ? ['', '¼', '½', '¾'][f] : 'H' + Math.ceil(q / 4)}</button>`);
      }
      return `<div class="juz"><div class="juz-h"><span class="star"><span>${i + 1}</span></span>
        <button class="mid" style="text-align:start" data-q="${i * 8 + 1}"><span class="n1" style="font-weight:700">Juz ${i + 1}</span><br>
        <span class="muted">Commence à ${esc(su.name)} ${j[1]}</span>
        <span class="mini"><i style="width:${(rd / (b - a + 1) * 100).toFixed(1)}%"></i></span></button></div>
        <div class="chips">${chips.join('')}</div></div>`;
    }).join('')}</div>`;
  } else {
    const isF = homeTab === 'favoris';
    const keys = Object.keys(isF ? favs : notes).sort((x, y) => { const [a, b] = x.split(':').map(Number), [c, d] = y.split(':').map(Number); return a - c || b - d; });
    if (!keys.length) {
      el.innerHTML = `<div class="empty"><div class="star"></div>${isF ? 'Aucun favori pour l’instant.<br>Touche un verset puis « Ajouter aux favoris ».' : 'Aucune note pour l’instant.<br>Touche un verset puis « Ajouter une note ».'}</div>`;
      return;
    }
    el.innerHTML = `<div class="list" id="kl"></div>`;
    Promise.all(keys.map(async k => { const [s, v] = k.split(':').map(Number); const d = await loadSurah(s); return { k, s, v, t: d[v - 1] }; })).then(rows => {
      const kl = $('#kl'); if (!kl) return;
      kl.innerHTML = rows.map(r => `<button class="res" data-go="s/${r.s}/${r.v}"><b>${esc(SUR[r.s - 1].name)} · ${r.v}</b>
        ${isF ? `<p>${esc(r.t[3])}</p>` : `<p style="white-space:pre-wrap">${esc(notes[r.k].t)}</p><p class="muted" style="font-size:13px">${esc(r.t[3].slice(0, 120))}${r.t[3].length > 120 ? '…' : ''}</p>`}</button>`).join('');
    });
  }
}

/* ---------- lecture ---------- */
async function renderReader(s, v) {
  if (s < 1 || s > 114) s = 1;
  cur = { view: 'reader', s };
  const su = SUR[s - 1];
  $('#app').innerHTML = `
  <header class="top zel sticky rhead"><div class="row">
    <button class="ibtn" data-go="" aria-label="Retour">${ic('back')}</button>
    <div class="mid"><b>${esc(su.name)}</b><span id="pos">${esc(su.fr)}</span></div>
    <button class="ibtn" id="markbtn" data-a="mark" aria-label="Placer un signet">${ic(marks[s] ? 'markF' : 'mark')}</button>
    <button class="ibtn rate" id="ratebtn" data-a="rate" aria-label="Vitesse de lecture">${rateLbl(S.rate || 1)}</button>
    <button class="ibtn" data-a="playfrom" aria-label="Écouter la sourate">${ic('play')}</button>
    <button class="ibtn" data-a="settings" aria-label="Réglages">${ic('gear')}</button>
  </div></header>
  <main>
    <div class="stitle" lang="ar">${esc(su.ar)}</div>
    <div class="sinfo"><span class="pill">${su.v} versets</span><span class="pill">${su.rev}</span>
      <button class="pill" id="dlbtn" data-s="${s}" data-a="dl">${ic('dl')} Télécharger l'audio</button></div>
    ${s !== 1 && s !== 9 ? `<div class="bism" lang="ar">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>` : ''}
    <div id="ayahs"><div class="empty">Chargement…</div></div>
    <div class="navs">
      ${s > 1 ? `<button class="btn ghost" data-go="s/${s - 1}">${ic('back')} ${esc(SUR[s - 2].name)}</button>` : '<span></span>'}
      ${s < 114 ? `<button class="btn green" data-go="s/${s + 1}">${esc(SUR[s].name)} ›</button>` : ''}
    </div>
  </main>`;
  refreshDl();
  const d = await loadSurah(s);
  if (cur.s !== s) return;
  $('#ayahs').innerHTML = d.map((t, i) => verseHTML(s, i + 1, t)).join('');
  observe(s);
  highlight();
  if (v >= 1) {
    const el = document.getElementById('a' + v);
    if (el) { el.scrollIntoView({ block: 'start' }); el.classList.add('flash'); }
  }
}
function verseHTML(s, v, t) {
  const k = s + ':' + v, n = notes[k], [aw, map, trFull, fr] = t;
  // index du segment phonétique pour chaque mot arabe (un mot vide partage le segment précédent)
  let last = 0;
  const ti = aw.map((_, i) => (map[i] ? (last = i) : last));
  const arH = aw.map((w, i) => `<span class="w" data-i="${i}" data-t="${ti[i]}">${esc(w)}</span>`).join(' ');
  const trH = map.length ? map.map((c, i) => c ? `<span class="tw" data-t="${i}">${esc(c)}</span>` : '').filter(Boolean).join(' ') : esc(trFull);
  const eye = (what, label) => `<button class="eye" data-a="hide-${what}" aria-label="Masquer ${label}">${ic('eyeOff')}</button>`;
  const snd = `<button class="eye snd" data-a="vsound" aria-label="Écouter le verset ${v}">${ic('sound')}</button>`;
  const show = (what, label) => `<button class="pill show" data-a="show-${what}">${ic('eye')} ${label}</button>`;
  return `<article class="ayah" id="a${v}" data-v="${v}">
    <div class="ayah-top"><span class="star"><span>${v}</span></span>
      ${S.translit ? '' : show('tr', 'Phonétique')}${S.trans ? '' : show('fr', 'Traduction')}<span class="sp"></span>
      ${!S.translit && !S.trans ? snd : ''}
      ${marks[s]?.v === v ? `<span class="flag" title="Signet">${ic('markF')}</span>` : ''}
      ${favs[k] ? `<span class="flag" title="Favori">${ic('heartF')}</span>` : ''}
      ${n ? `<span class="flag" title="Note">${ic('note')}</span>` : ''}
      <button class="ibtn" data-a="verse" aria-label="Actions du verset ${v}">${ic('more')}</button></div>
    <p class="ar" lang="ar">${arH}</p>
    <div class="wtip" hidden></div>
    ${S.translit ? `<p class="tr"><span>${trH}</span>${S.trans ? '' : snd}${eye('tr', 'la phonétique')}</p>` : ''}
    ${S.trans ? `<p class="fr"><span>${esc(fr)}</span>${snd}${eye('fr', 'la traduction')}</p>` : ''}
    ${n ? `<div class="note"><b>Ma note</b>${esc(n.t)}</div>` : ''}
  </article>`;
}
function refreshVerse(s, v) {
  const el = document.getElementById('a' + v);
  if (!el || cur.s !== s) return;
  const t = cache.get(s)[v - 1];
  const tmp = document.createElement('div'); tmp.innerHTML = verseHTML(s, v, t);
  const nw = tmp.firstElementChild; if (el.classList.contains('playing')) nw.classList.add('playing');
  el.replaceWith(nw); io?.observe(nw);
}
let lastSaveT;
function observe(s) {
  const su = SUR[s - 1];
  const seen = new Set();
  io = new IntersectionObserver(es => {
    for (const e of es) { const v = +e.target.dataset.v; if (e.isIntersecting) { seen.add(v); markRead(su.g + v); } else seen.delete(v); }
    if (!seen.size) return;
    const top = Math.min(...seen);
    const p = posOf(su.g + top);
    const pe = $('#pos'); if (pe) pe.textContent = `Juz ${p.juz} · ${rubLabel(p.rub)}`;
    clearTimeout(lastSaveT);
    lastSaveT = setTimeout(() => { if (last && last.s === s && last.v === top) return; last = { s, v: top }; store.set('last', last); }, 400);
  }, { rootMargin: '-80px 0px -55% 0px' });
  document.querySelectorAll('.ayah').forEach(a => io.observe(a));
}
function topVerse() {
  const els = document.querySelectorAll('.ayah');
  const hb = ($('.rhead')?.getBoundingClientRect().bottom || 80) + 60; // verset réellement visible sous l'en-tête
  for (const e of els) if (e.getBoundingClientRect().bottom > hb) return +e.dataset.v;
  return 1;
}

function rerenderVerses() {
  const s = cur.s, d = cache.get(s); if (!d || !$('#ayahs')) return;
  if (io) io.disconnect();
  $('#ayahs').innerHTML = d.map((t, i) => verseHTML(s, i + 1, t)).join('');
  observe(s); highlight();
}
function wordTap(w) {
  const card = w.closest('.ayah'), on = w.classList.contains('sel');
  document.querySelectorAll('.w.sel,.tw.sel').forEach(x => x.classList.remove('sel'));
  document.querySelectorAll('.wtip:not([hidden])').forEach(x => { x.hidden = true; });
  if (on) return;
  const t = w.dataset.t;
  card.querySelectorAll(`.w[data-t="${t}"]`).forEach(x => x.classList.add('sel'));
  const tw = card.querySelector(`.tw[data-t="${t}"]`);
  if (tw) { tw.classList.add('sel'); return; }
  // phonétique masquée : on l'affiche dans une petite bulle sous le verset
  const d = cache.get(cur.s)?.[+card.dataset.v - 1];
  const txt = d && (d[1][+t] || d[2]);
  if (txt) { const tip = card.querySelector('.wtip'); tip.textContent = txt; tip.hidden = false; }
}

/* ---------- feuilles d'actions ---------- */
function sheet(html) {
  $('#layer').innerHTML = `<div class="scrim" data-a="close"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
}
const closeSheet = () => { $('#layer').innerHTML = ''; };
$('#layer').addEventListener('click', e => { if (e.target.classList.contains('scrim')) closeSheet(); });
function verseSheet(s, v) {
  const k = s + ':' + v;
  sheet(`<h3>${esc(SUR[s - 1].name)} · verset ${v}</h3><div class="sub">${esc(SUR[s - 1].fr)}</div>
  <div class="acts">
    <button class="act" data-a="vplay1" data-s="${s}" data-v="${v}">${ic('play')} Écouter ce verset</button>
    <button class="act" data-a="vplayc" data-s="${s}" data-v="${v}">${ic('chain')} Écouter à partir d'ici</button>
    <button class="act" data-a="${marks[s]?.v === v ? 'mdel' : 'vmark'}" data-s="${s}" data-v="${v}">${ic(marks[s]?.v === v ? 'markF' : 'mark')} ${marks[s]?.v === v ? 'Retirer le signet' : 'Placer le signet ici'}</button>
    <button class="act" data-a="vfav" data-s="${s}" data-v="${v}">${ic(favs[k] ? 'heartF' : 'heart')} ${favs[k] ? 'Retirer des favoris' : 'Ajouter aux favoris'}</button>
    <button class="act" data-a="vnote" data-s="${s}" data-v="${v}">${ic('note')} ${notes[k] ? 'Modifier la note' : 'Ajouter une note'}</button>
    <button class="act" data-a="vcopy" data-s="${s}" data-v="${v}">${ic('copy')} Copier le verset</button>
  </div>`);
}
function noteSheet(s, v) {
  const k = s + ':' + v;
  sheet(`<h3>Note · ${esc(SUR[s - 1].name)} ${v}</h3><div class="sub">Visible sous le verset et dans l'onglet Notes.</div>
  <textarea id="nt" placeholder="Ta réflexion, un rappel, une explication…">${esc(notes[k]?.t || '')}</textarea>
  <div class="row2">${notes[k] ? `<button class="btn ghost" data-a="ndel" data-s="${s}" data-v="${v}">${ic('trash')} Supprimer</button>` : ''}
  <button class="btn" data-a="nsave" data-s="${s}" data-v="${v}">Enregistrer</button></div>`);
  setTimeout(() => $('#nt')?.focus(), 250);
}

/* ---------- synchronisation (Supabase) ---------- */
const SB_URL = 'https://zqosxqaswotfjdfqbhqr.supabase.co';
const SB_KEY = 'sb_publishable_7wsHRQoe6ZsL8qkoExwIzw_8TUUjGlu';
var auth = store.get('auth', null); // {at, rt, exp, email, uid}
async function sbAuth(grant, body) {
  const r = await fetch(`${SB_URL}/auth/v1/token?grant_type=${grant}`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(d.error_description || d.msg || d.error || 'auth'); e.status = r.status; throw e; }
  auth = { at: d.access_token, rt: d.refresh_token, exp: Date.now() + (d.expires_in - 60) * 1000, email: d.user?.email || auth?.email, uid: d.user?.id || auth?.uid };
  store.set('auth', auth); return auth;
}
async function sbToken() {
  if (!auth) throw new Error('noauth');
  if (Date.now() < auth.exp) return auth.at;
  try { await sbAuth('refresh_token', { refresh_token: auth.rt }); }
  catch (e) { if (e.status === 400 || e.status === 401) { auth = null; store.set('auth', null); renderSyncCard(); } throw e; }
  return auth.at;
}
async function sbRest(method, body) {
  const t = await sbToken();
  const r = await fetch(`${SB_URL}/rest/v1/coran_sync${method === 'GET' ? '?select=data' : ''}`, {
    method, headers: { apikey: SB_KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error('rest ' + r.status);
  return method === 'GET' ? r.json() : null;
}
const readB64 = () => { let x = ''; for (const b of read) x += String.fromCharCode(b); return btoa(x); };
function snapshot() {
  const set = {}; SYNC_SET.forEach(f => { if (S[f] !== undefined) set[f] = S[f]; }); set.su = S.su || 0;
  return { v: 1, favs, notes, marks, tomb: store.get('tomb', {}), last, read: readB64(), rs: store.get('rs', 0), khatms, set, tb, dk };
}
const tsOf = { favs: x => x || 0, notes: x => x?.d || 0, marks: x => x?.t || 0 };
function mergeMap(k, a = {}, b = {}, tomb) {
  const out = {};
  for (const x of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = a[x], vb = b[x], ta = va != null ? tsOf[k](va) : -1, tb2 = vb != null ? tsOf[k](vb) : -1;
    const v = ta >= tb2 ? va : vb, t = Math.max(ta, tb2);
    if ((tomb[k + '|' + x] || 0) >= t) continue;
    out[x] = v;
  }
  return out;
}
function merge(L, R) {
  if (!R || !R.v) return L;
  const tomb = Object.assign({}, R.tomb || {});
  for (const x in L.tomb) tomb[x] = Math.max(tomb[x] || 0, L.tomb[x]);
  const old = Date.now() - 120 * 864e5; for (const x in tomb) if (tomb[x] < old) delete tomb[x];
  const M = { v: 1, tomb };
  for (const k of ['favs', 'notes', 'marks']) M[k] = mergeMap(k, L[k], R[k], tomb);
  M.last = (R.last?.u || 0) > (L.last?.u || 0) ? R.last : L.last;
  const lrs = L.rs || 0, rrs = R.rs || 0;
  if (rrs > lrs) { M.read = R.read || ''; M.rs = rrs; M.khatms = R.khatms || 0; }
  else if (lrs > rrs) { M.read = L.read; M.rs = lrs; M.khatms = L.khatms; }
  else {
    const a = atob(L.read || ''), b = atob(R.read || ''); let x = '';
    for (let i = 0; i < 780; i++) x += String.fromCharCode((a.charCodeAt(i) || 0) | (b.charCodeAt(i) || 0));
    M.read = btoa(x); M.rs = lrs; M.khatms = Math.max(L.khatms || 0, R.khatms || 0);
  }
  M.set = (R.set?.su || 0) > (L.set?.su || 0) ? R.set : L.set;
  M.tb = (R.tb?.u || 0) > (L.tb?.u || 0) ? R.tb : L.tb;
  if (L.dk?.d === R.dk?.d && R.dk) { const c = Object.assign({}, R.dk.c); for (const i in L.dk.c) c[i] = Math.max(c[i] || 0, L.dk.c[i]); M.dk = { d: L.dk.d, c }; }
  else M.dk = R.dk?.d === todayKey() ? R.dk : L.dk;
  return M;
}
function applySnap(M) {
  const before = JSON.stringify(snapshot());
  Sy.applying = true;
  try {
    favs = M.favs; notes = M.notes; marks = M.marks; last = M.last; khatms = M.khatms;
    store.set('favs', favs); store.set('notes', notes); store.set('marks', marks); store.set('last', last); store.set('khatms', khatms);
    store.set('tomb', M.tomb); store.set('rs', M.rs || 0);
    read = new Uint8Array(780); const r = atob(M.read || ''); for (let i = 0; i < r.length && i < 780; i++) read[i] = r.charCodeAt(i);
    store.set('read', M.read || '');
    if (M.set) { SYNC_SET.forEach(f => { if (M.set[f] !== undefined) S[f] = M.set[f]; }); S.su = M.set.su || 0; store.set('settings', S); applySettings(); P.chain = S.chain; if (typeof applyRate === 'function') applyRate(); }
    if (M.tb) { tb = M.tb; store.set('tb', tb); }
    if (M.dk) { dk = M.dk; store.set('dk', dk); }
  } finally { Sy.applying = false; }
  return before !== JSON.stringify(snapshot());
}
function refreshAfterSync() {
  if (cur.view === 'home') { const y = window.scrollY; renderHome(); window.scrollTo(0, y); }
  else if (cur.view === 'reader') { updMarkBtn(); document.querySelectorAll('.ayah').forEach(a => refreshVerse(cur.s, +a.dataset.v)); }
}
async function syncNow(manual) {
  if (!auth) return;
  if (Sy.busy) { Sy.again = true; return; }
  Sy.busy = true; clearTimeout(Sy.timer); renderSyncCard();
  try {
    const rows = await sbRest('GET');
    const L = snapshot(), M = merge(L, rows[0]?.data);
    if (applySnap(M)) refreshAfterSync();
    await sbRest('POST', { data: snapshot(), updated_at: new Date().toISOString() });
    Sy.err = ''; store.set('synced', Date.now());
    if (manual) toast('Synchronisé');
  } catch (e) {
    Sy.err = e.message === 'noauth' ? '' : (navigator.onLine ? 'Synchro impossible pour le moment' : 'Hors ligne');
    if (manual && Sy.err) toast(Sy.err);
  } finally {
    Sy.busy = false; renderSyncCard();
    if (Sy.again) { Sy.again = false; syncSoon(); }
  }
}
function syncSoon() { if (!auth) return; clearTimeout(Sy.timer); Sy.timer = setTimeout(() => syncNow(false), 2500); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow(false); else if (Sy.timer) { clearTimeout(Sy.timer); syncNow(false); } });
window.addEventListener('online', () => syncNow(false));
function syncCardHTML() {
  if (!auth) return `<div><div class="muted">Connecte-toi avec ton compte (le même que pour tes autres applis) pour retrouver signets, favoris, notes et progression sur l'iPhone et l'iPad.</div>
    <input class="inp" id="sbmail" type="email" autocomplete="username" inputmode="email" placeholder="E-mail" autocapitalize="off">
    <input class="inp" id="sbpw" type="password" autocomplete="current-password" placeholder="Mot de passe">
    <div class="row2"><button class="btn" data-a="sblogin">Se connecter</button></div></div>`;
  const t = store.get('synced', 0);
  const when = t ? new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(t) : 'jamais';
  return `<div><div class="lbl"><span>Connectée<br><small>${esc(auth.email || '')}</small></span><span class="pill">${Sy.busy ? 'Synchro…' : ic('check') + ' Actif'}</span></div>
    <div class="muted" style="margin-top:6px">${Sy.err ? esc(Sy.err) + ' · ' : ''}Dernière synchro : ${when}. La taille du texte, les polices et le thème restent propres à chaque appareil.</div>
    <div class="row2"><button class="btn ghost" data-a="sbout">Se déconnecter</button><button class="btn" data-a="sbsync">Synchroniser</button></div></div>`;
}
function renderSyncCard() { const el = $('#synccard'); if (el) el.innerHTML = syncCardHTML(); }
async function sbLogin() {
  const email = $('#sbmail').value.trim(), password = $('#sbpw').value;
  if (!email || !password) return toast('E-mail et mot de passe requis');
  try { await sbAuth('password', { email, password }); }
  catch (e) { return toast(e.status === 400 ? 'E-mail ou mot de passe incorrect' : 'Connexion impossible'); }
  toast('Connectée'); renderSyncCard(); syncNow(true);
}

/* ---------- réglages ---------- */
async function renderSettings() {
  cur = { view: 'settings', s: 0 };
  $('#app').innerHTML = `
  <header class="top zel sticky"><div class="row">
    <button class="ibtn" data-a="back" aria-label="Retour">${ic('back')}</button>
    <h1 style="text-align:center">Réglages</h1><span class="ibtn"></span></div></header>
  <main>
    <div class="sec">Synchronisation</div>
    <div class="card set" id="synccard">${syncCardHTML()}</div>
    <div class="sec">Apparence</div>
    <div class="card set">
      <div><div class="lbl">Thème</div><div class="seg">
        ${[['auto', 'Auto'], ['light', 'Clair'], ['dark', 'Sombre']].map(([k, l]) => `<button data-theme-set="${k}" aria-pressed="${S.theme === k}">${l}</button>`).join('')}</div></div>
      <div><div class="lbl"><span>Afficher la phonétique<br><small>Translittération sous le texte arabe</small></span>
        <label class="sw"><input type="checkbox" id="ctr" ${S.translit ? 'checked' : ''} aria-label="Afficher la phonétique"><i></i></label></div></div>
      <div><div class="lbl"><span>Afficher la traduction<br><small>Traduction française sous chaque verset</small></span>
        <label class="sw"><input type="checkbox" id="cfr" ${S.trans ? 'checked' : ''} aria-label="Afficher la traduction"><i></i></label></div></div>
      <div><div class="lbl"><span>Dhikr : phonétique</span>
        <label class="sw"><input type="checkbox" id="cdktr" ${S.dkTr ? 'checked' : ''} aria-label="Phonétique des dhikr"><i></i></label></div></div>
      <div><div class="lbl"><span>Dhikr : traduction</span>
        <label class="sw"><input type="checkbox" id="cdkfr" ${S.dkFr ? 'checked' : ''} aria-label="Traduction des dhikr"><i></i></label></div></div>
    </div>
    ${textBlock('ar')}${textBlock('tr')}${textBlock('fr')}
    <div class="sec">Récitateur</div>
    <div class="card set"><div role="radiogroup">
      ${Object.entries(RECITERS).filter(([k, r]) => !r.onlyFull || (qdcMap && qdcMap[k] != null)).map(([k, r]) => `<button class="rad" role="radio" data-rec="${k}" aria-checked="${S.reciter === k}"><i></i>${esc(r.name)}</button>`).join('')}
    </div></div>
    <div class="sec">Vitesse de lecture</div>
    <div class="card set"><div class="rates">${RATES.map(r => `<button class="pill" data-rate="${r}" aria-pressed="${(S.rate || 1) === r}">${rateLbl(r)}</button>`).join('')}</div></div>
    <div class="sec">Audio téléchargé</div>
    <div class="card set"><div id="dls"><span class="muted">Chargement…</span></div></div>
    <div class="sec">Mes données</div>
    <div class="card set">
      <div><div class="muted">Signets, favoris, notes, progression et réglages restent sur ce téléphone. Exporte-les de temps en temps pour ne rien perdre.</div>
      <div class="row2"><button class="btn ghost" data-a="export">${ic('dl')} Exporter</button>
      <label class="btn ghost" style="cursor:pointer">Importer<input type="file" id="imp" accept="application/json,.json" hidden></label></div></div>
      <div><div class="lbl"><span>Progression du khatm<br><small>${totalRead().toLocaleString('fr-FR')} versets lus · ${khatms} khatm${khatms > 1 ? 's' : ''} terminé${khatms > 1 ? 's' : ''}</small></span>
        <button class="btn small ghost" data-a="resetk">Remettre à zéro</button></div></div>
    </div>
    <div class="sec">À propos</div>
    <div class="card set"><div class="about">
      Texte arabe : rasm Hafs du Complexe du Roi Fahd · Traduction : Muhammad Hamidullah · Phonétique : Tanzil — via
      <a href="https://github.com/fawazahmed0/quran-api">quran-api</a>.<br>
      Récitations : <a href="https://everyayah.com">everyayah.com</a>.<br>
      Le texte fonctionne hors ligne. L'audio demande une connexion, sauf pour les sourates téléchargées.
    </div></div>
  </main>`;
  renderDls();
  if (!qdcMap) qdcResolve().then(m => { if (m.idris != null && cur.view === 'settings') renderSettings(); });
}
async function renderDls() {
  const el = $('#dls'); if (!el) return;
  const L = await downloadedList();
  if (!L.length) { el.innerHTML = '<span class="muted">Aucune sourate téléchargée. Dans une sourate, touche « Télécharger l’audio ».</span>'; return; }
  const tot = L.reduce((a, b) => a + (b.bytes || 0), 0);
  L.sort((a, b) => a.key.localeCompare(b.key, 'fr', { numeric: true }));
  el.innerHTML = `<div class="muted" style="margin-bottom:4px">${L.length} sourate${L.length > 1 ? 's' : ''} · ${fmtBytes(tot)}</div>` + L.map(x => {
    const [r, s] = x.key.split('/');
    return `<div class="dl"><div class="mid"><b>${esc(SUR[s - 1].name)}</b><br><span class="muted">${esc(RECITERS[r]?.name || r)} · ${fmtBytes(x.bytes || 0)}</span></div>
      <button class="ibtn" data-a="deldl" data-r="${esc(r)}" data-s="${s}" aria-label="Supprimer">${ic('trash')}</button></div>`;
  }).join('');
}
function exportData() {
  const data = { app: 'mon-coran', version: 1, date: new Date().toISOString(), settings: S, favs, notes, marks, last, khatms, read: store.get('read', '') };
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const name = `mon-coran-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Sauvegarde Coran' }).catch(() => {}); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
async function importData(f) {
  try {
    const d = JSON.parse(await f.text());
    if (d.app !== 'mon-coran') throw 0;
    S = Object.assign({}, DEF, d.settings || {}); favs = d.favs || {}; notes = d.notes || {}; marks = d.marks || {}; last = d.last || null; khatms = d.khatms || 0;
    store.set('settings', S); store.set('favs', favs); store.set('notes', notes); store.set('marks', marks); store.set('last', last); store.set('khatms', khatms); store.set('read', d.read || '');
    location.reload();
  } catch { toast('Fichier de sauvegarde invalide'); }
}

/* ---------- recherche ---------- */
let FR = null;
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘`]/g, "'").toLowerCase();
async function renderSearch() {
  cur = { view: 'search', s: 0 };
  $('#app').innerHTML = `
  <header class="top zel sticky"><div class="row">
    <button class="ibtn" data-a="back" aria-label="Retour">${ic('back')}</button>
    <label class="search">${ic('search')}<input id="q" type="search" placeholder="Un mot, ou 2:255" autocomplete="off" enterkeyhint="search"></label>
  </div></header>
  <main><div id="sr"><div class="empty"><div class="star"></div>Cherche un mot dans la traduction française,<br>ou tape une référence comme <b>2:255</b>.</div></div></main>`;
  const q = $('#q'); q.focus();
  let t; q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => doSearch(q.value), 200); });
  if (!FR) { const r = await fetch('data/fr.json'); const a = await r.json(); FR = a.map(x => [x, norm(x)]); }
}
function doSearch(q) {
  const el = $('#sr'); if (!el || !FR) return;
  q = q.trim();
  const ref = q.match(/^(\d{1,3})\s*[:. ]\s*(\d{1,3})$/);
  if (ref) {
    const s = +ref[1], v = +ref[2];
    if (s >= 1 && s <= 114 && v >= 1 && v <= SUR[s - 1].v) {
      el.innerHTML = `<button class="res" data-go="s/${s}/${v}"><b>${esc(SUR[s - 1].name)} · ${v}</b><p>${esc(FR[SUR[s - 1].g + v - 1][0])}</p></button>`; return;
    }
  }
  const nq = norm(q);
  if (nq.length < 3) { el.innerHTML = '<div class="empty">Au moins 3 lettres.</div>'; return; }
  const out = []; let total = 0;
  for (let i = 0; i < FR.length; i++) {
    const p = FR[i][1].indexOf(nq);
    if (p < 0) continue;
    total++;
    if (out.length < 150) out.push([i, p]);
  }
  if (!total) { el.innerHTML = '<div class="empty">Aucun résultat.</div>'; return; }
  el.innerHTML = `<div class="muted" style="margin-bottom:10px">${total} verset${total > 1 ? 's' : ''}${total > 150 ? ' · 150 premiers affichés' : ''}</div>` + out.map(([i, p]) => {
    const g = i + 1; let s = 1; while (s < 114 && SUR[s].g < g) s++;
    const v = g - SUR[s - 1].g, txt = FR[i][0];
    return `<button class="res" data-go="s/${s}/${v}"><b>${esc(SUR[s - 1].name)} · ${v}</b><p>${esc(txt.slice(0, p))}<mark>${esc(txt.slice(p, p + nq.length))}</mark>${esc(txt.slice(p + nq.length))}</p></button>`;
  }).join('');
}

/* ---------- navigation principale ---------- */
const NAVS = [['', 'Coran', 'book'], ['priere', 'Prière', 'clock'], ['dhikr', 'Dhikr', 'beads'], ['guide', 'Guide', 'guide'], ['qibla', 'Qibla', 'compass']];
function renderNav(active) {
  const n = $('#nav');
  if (active == null) { n.hidden = true; document.body.classList.remove('hasnav'); return; }
  n.hidden = false; document.body.classList.add('hasnav');
  n.innerHTML = NAVS.map(([h, l, i]) => `<button data-go="${h}" aria-current="${active === h ? 'page' : 'false'}">${ic(i)}<span>${l}</span></button>`).join('');
}

/* ---------- dhikr ---------- */
let AD = null;
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
let dk = store.get('dk', { d: todayKey(), c: {} });
const dkCounts = () => { if (dk.d !== todayKey()) { dk = { d: todayKey(), c: {} }; store.set('dk', dk); } return dk.c; };
const dkSave = () => store.set('dk', dk);
async function loadAdhkar() { if (!AD) AD = await (await fetch('data/adhkar.json')).json(); return AD; }
const catDone = c => { const k = dkCounts(); return c.items.filter(i => (k[i.id] || 0) >= i.n).length; };
const nowCat = () => { const h = new Date().getHours(); return h >= 3 && h < 14 ? 'matin' : (h >= 14 ? 'soir' : 'soir'); };

async function renderDhikr() {
  cur = { view: 'dhikr', s: 0 }; renderNav('dhikr');
  await loadAdhkar();
  const nc = nowCat(), tb = store.get('tb', { p: 0, t: 33, n: 0, total: 0 });
  $('#app').innerHTML = `
  <header class="top zel"><div class="row">
    <h1>Dhikr<small>Invocations et rappels</small></h1>
    <button class="ibtn" data-a="settings" aria-label="Réglages">${ic('gear')}</button>
  </div></header>
  <main>
    <button class="card tbcard" data-go="tasbih">
      <span class="star big"><span>${tb.n % tb.t || (tb.n ? tb.t : 0)}</span></span>
      <span class="mid"><b>Compteur libre</b><span class="muted">Chapelet numérique · ${esc(TB[tb.p] ? TB[tb.p].tr : '')}</span></span>
      <span class="btn small">Ouvrir</span>
    </button>
    <div class="cgrid">${AD.cats.map(c => {
      const d = catDone(c), n = c.items.length;
      return `<button class="ccard ${c.id === nc ? 'now' : ''}" data-go="dhikr/${c.id}">
        ${c.id === nc ? '<span class="badge">Maintenant</span>' : ''}
        <span class="cic">${ic(c.icon)}</span>
        <b>${esc(c.name)}</b><span class="muted">${esc(c.sub)}</span>
        <span class="mini"><i style="width:${(d / n * 100).toFixed(1)}%"></i></span>
        <span class="cnt">${d}/${n} aujourd'hui</span></button>`;
    }).join('')}</div>
  </main>`;
}

function dhikrItemHTML(it, idx) {
  const k = dkCounts(), c = Math.min(k[it.id] || 0, it.n), done = c >= it.n;
  const eye = (w, l) => `<button class="eye" data-a="dk-hide-${w}" aria-label="Masquer ${l}">${ic('eyeOff')}</button>`;
  const show = (w, l) => `<button class="pill show" data-a="dk-show-${w}">${ic('eye')} ${l}</button>`;
  const R = 20, C = 2 * Math.PI * R;
  return `<article class="dk ${done ? 'done' : ''}" id="dk-${esc(it.id)}" data-id="${esc(it.id)}" data-i="${idx}">
    <div class="ayah-top">
      ${it.title ? `<b class="dkt">${esc(it.title)}</b>` : ''}
      ${S.dkTr ? '' : show('tr', 'Phonétique')}${S.dkFr ? '' : show('fr', 'Traduction')}<span class="sp"></span>
      ${it.n > 1 ? `<span class="pill">${it.n} fois</span>` : ''}
    </div>
    <p class="ar dkar" lang="ar">${esc(it.ar)}</p>
    ${S.dkTr ? `<p class="tr"><span>${esc(it.tr)}</span>${eye('tr', 'la phonétique')}</p>` : ''}
    ${S.dkFr ? `<p class="fr"><span>${esc(it.fr)}</span>${eye('fr', 'la traduction')}</p>` : ''}
    ${it.note ? `<p class="dknote">${esc(it.note)}</p>` : ''}
    <div class="dkfoot">
      <span class="src">${esc(it.src)}</span>
      ${c ? `<button class="eye" data-a="dk-reset" aria-label="Remettre à zéro">${ic('reset')}</button>` : ''}
      <span class="counter" aria-live="polite"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="${R}" fill="none" stroke="var(--surface2)" stroke-width="4"/>
        <circle cx="24" cy="24" r="${R}" fill="none" stroke="var(--hl-line)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C * c / it.n} ${C}" transform="rotate(-90 24 24)"/></svg>
        <b>${done ? ic('heartS') : c}</b></span>
      <span class="ctr-l">${done ? 'Terminé' : `${c} / ${it.n}`}</span>
      <span class="tapheart">${ic('heartS')}</span>
    </div>
  </article>`;
}
async function renderDhikrCat(id) {
  await loadAdhkar();
  const c = AD.cats.find(x => x.id === id); if (!c) return go('dhikr');
  cur = { view: 'dhikrcat', s: 0, cat: id }; renderNav('dhikr');
  const d = catDone(c), n = c.items.length;
  $('#app').innerHTML = `
  <header class="top zel sticky rhead"><div class="row">
    <button class="ibtn" data-go="dhikr" aria-label="Retour">${ic('back')}</button>
    <div class="mid"><b>${esc(c.name)}</b><span id="dkprog">${d} / ${n} terminés aujourd'hui</span></div>
    <button class="ibtn" data-a="dk-resetall" aria-label="Tout remettre à zéro">${ic('reset')}</button>
  </div></header>
  <main>
    <p class="muted dkhelp">Touche une invocation pour compter. Le compteur se remet à zéro chaque jour.</p>
    <div id="dklist">${c.items.map(dhikrItemHTML).join('')}</div>
  </main>`;
}
function dkRefresh(id) {
  const c = AD.cats.find(x => x.id === cur.cat); if (!c) return;
  const idx = c.items.findIndex(i => i.id === id), el = document.getElementById('dk-' + id);
  if (el && idx >= 0) { const t = document.createElement('div'); t.innerHTML = dhikrItemHTML(c.items[idx], idx); el.replaceWith(t.firstElementChild); }
  const p = $('#dkprog'); if (p) p.textContent = `${catDone(c)} / ${c.items.length} terminés aujourd'hui`;
}
function dkTap(card, pt) {
  const c = AD.cats.find(x => x.id === cur.cat), it = c && c.items[+card.dataset.i]; if (!it) return;
  const k = dkCounts(), v = k[it.id] || 0;
  if (v >= it.n) return;
  k[it.id] = v + 1; dkSave();
  try { navigator.vibrate?.(k[it.id] >= it.n ? [30, 60, 30] : 12); } catch {}
  heartBurst(card, pt);
  if (k[it.id] >= it.n) dkRefresh(it.id);
  else {
    const n = k[it.id], C = 2 * Math.PI * 20, ring = card.querySelectorAll('.counter circle')[1];
    if (ring) ring.setAttribute('stroke-dasharray', `${C * n / it.n} ${C}`);
    const bb = card.querySelector('.counter b'); if (bb) bb.textContent = n;
    const l = card.querySelector('.ctr-l'); if (l) l.textContent = `${n} / ${it.n}`;
    const ctr = card.querySelector('.counter'); if (ctr) { ctr.classList.remove('pop'); void ctr.offsetWidth; ctr.classList.add('pop'); }
    if (!card.querySelector('[data-a=dk-reset]')) { const rb = document.createElement('button'); rb.className = 'eye'; rb.dataset.a = 'dk-reset'; rb.setAttribute('aria-label', 'Remettre à zéro'); rb.innerHTML = ic('reset'); card.querySelector('.src').after(rb); }
  }
  if (k[it.id] >= it.n) {
    const nx = c.items.slice(+card.dataset.i + 1).find(i => (k[i.id] || 0) < i.n);
    if (nx) setTimeout(() => document.getElementById('dk-' + nx.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 450);
    else setTimeout(() => toast(`${c.name} : tout est terminé`), 300);
  }
}

/* ---------- compteur libre ---------- */
const TB = [
  { ar: 'سُبْحَانَ اللَّهِ', tr: 'Subhâna Llâh', fr: 'Gloire à Allah' },
  { ar: 'الْحَمْدُ لِلَّهِ', tr: 'Al-hamdu li-Llâh', fr: 'Louange à Allah' },
  { ar: 'اللَّهُ أَكْبَرُ', tr: 'Allâhu akbar', fr: 'Allah est le plus grand' },
  { ar: 'لَا إِلَهَ إِلَّا اللَّهُ', tr: 'Lâ ilâha illa Llâh', fr: "Il n'y a de divinité qu'Allah" },
  { ar: 'أَسْتَغْفِرُ اللَّهَ', tr: 'Astaghfiru Llâh', fr: 'Je demande pardon à Allah' },
  { ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', tr: 'Subhâna Llâhi wa bi-hamdih', fr: 'Gloire et louange à Allah' },
  { ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', tr: 'Lâ hawla wa lâ quwwata illâ bi-Llâh', fr: "Il n'y a de force ni de puissance qu'en Allah" },
  { ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', tr: 'Allâhumma salli ʿalâ Muhammad', fr: 'Ô Allah, prie sur Muhammad' },
];
let tb = store.get('tb', { p: 0, t: 33, n: 0, total: 0 });
function renderTasbih() {
  cur = { view: 'tasbih', s: 0 }; renderNav('dhikr');
  $('#app').innerHTML = `
  <header class="top zel sticky rhead"><div class="row">
    <button class="ibtn" data-go="dhikr" aria-label="Retour">${ic('back')}</button>
    <div class="mid"><b>Compteur libre</b><span>Chapelet numérique</span></div>
    <button class="ibtn" data-a="tb-reset" aria-label="Remettre à zéro">${ic('reset')}</button>
  </div></header>
  <main class="tbmain">
    <div class="chipsx">${TB.map((x, i) => `<button class="pill ${i === tb.p ? 'on' : ''}" data-tbp="${i}">${esc(x.tr)}</button>`).join('')}</div>
    <div id="tbbody"></div>
  </main>`;
  tbDraw();
}
function tbDraw() {
  const el = $('#tbbody'); if (!el) return;
  const x = TB[tb.p], t = tb.t, inLap = t ? (tb.n % t === 0 && tb.n ? t : tb.n % t) : tb.n, laps = t ? Math.floor((tb.n - 1) / t) + (tb.n ? 1 : 0) : 0;
  const R = 120, C = 2 * Math.PI * R, frac = t ? inLap / t : 0;
  el.innerHTML = `
    <p class="tbar" lang="ar">${esc(x.ar)}</p>
    ${S.dkTr ? `<p class="tr" style="text-align:center">${esc(x.tr)}</p>` : ''}
    ${S.dkFr ? `<p class="fr" style="text-align:center;margin-top:2px">${esc(x.fr)}</p>` : ''}
    <button class="tbbtn ${t && inLap === t ? 'full' : ''}" data-a="tb-tap" aria-label="Compter">
      <svg viewBox="0 0 280 280"><circle cx="140" cy="140" r="${R}" fill="none" stroke="var(--surface2)" stroke-width="14"/>
      <circle cx="140" cy="140" r="${R}" fill="none" stroke="var(--hl-line)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C * frac} ${C}" transform="rotate(-90 140 140)"/></svg>
      <span><b>${inLap}</b><small>${t ? `sur ${t}` : 'sans limite'}${laps > 1 || (t && inLap === t) ? ` · tour ${laps}` : ''}</small></span>
    </button>
    <div class="seg tbseg">${[33, 99, 100, 0].map(v => `<button data-tbt="${v}" aria-pressed="${tb.t === v}">${v || '∞'}</button>`).join('')}</div>
    <p class="muted" style="text-align:center">Total cumulé : ${tb.total.toLocaleString('fr-FR')}</p>`;
}
function tbTap(pt) {
  tb.n++; tb.total++; store.set('tb', tb);
  try { navigator.vibrate?.(tb.t && tb.n % tb.t === 0 ? [40, 80, 40] : 10); } catch {}
  tbDraw();
  const btn = $('.tbbtn'); if (btn) { heartBurst(btn, pt, true); btn.classList.add('pop'); }
}
/* petits cœurs qui s'envolent à chaque comptage */
function heartBurst(host, pt, big) {
  const r = host.getBoundingClientRect();
  const x = pt ? pt.x : r.left + r.width - 50, y = pt ? pt.y : r.top + r.height - 40;
  const n = big ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const h = document.createElement('span');
    h.className = 'hb'; h.innerHTML = ic('heartS');
    h.style.left = x + 'px'; h.style.top = y + 'px';
    h.style.setProperty('--dx', ((Math.random() - .5) * 60).toFixed(0) + 'px');
    h.style.setProperty('--s', (big ? 1.3 : 1) * (0.8 + Math.random() * .5));
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 950);
  }
}
/* comptage instantané : on réagit au relâchement du doigt (sans attendre le « click ») */
let tapStart = null, tapDone = 0;
document.addEventListener('pointerdown', e => { tapStart = { x: e.clientX, y: e.clientY, t: Date.now() }; }, { passive: true });
document.addEventListener('pointerup', e => {
  const st = tapStart; tapStart = null;
  if (!st || Math.hypot(e.clientX - st.x, e.clientY - st.y) > 10 || Date.now() - st.t > 700) return;
  const pt = { x: e.clientX, y: e.clientY };
  const tbb = e.target.closest('.tbbtn');
  if (tbb) { tapDone = Date.now(); return tbTap(pt); }
  const dkc = e.target.closest('.dk');
  if (dkc && !e.target.closest('[data-a]')) { tapDone = Date.now(); return dkTap(dkc, pt); }
}, { passive: true });
document.addEventListener('pointercancel', () => { tapStart = null; }, { passive: true });

/* ---------- qibla ---------- */
const KAABA = [21.422487, 39.826206];
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
function qiblaBearing(lat, lon) {
  const p1 = rad(lat), p2 = rad(KAABA[0]), dl = rad(KAABA[1] - lon);
  return (deg(Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl))) + 360) % 360;
}
function distKm(lat, lon) {
  const p1 = rad(lat), p2 = rad(KAABA[0]), dp = p2 - p1, dl = rad(KAABA[1] - lon);
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
const CITIES = [['Paris', 48.8566, 2.3522, 'Europe/Paris'], ['Lyon', 45.764, 4.8357, 'Europe/Paris'], ['Marseille', 43.2965, 5.3698, 'Europe/Paris'], ['Toulouse', 43.6047, 1.4442, 'Europe/Paris'], ['Lille', 50.6292, 3.0573, 'Europe/Paris'], ['Bordeaux', 44.8378, -0.5792, 'Europe/Paris'], ['Nantes', 47.2184, -1.5536, 'Europe/Paris'], ['Strasbourg', 48.5734, 7.7521, 'Europe/Paris'], ['Bruxelles', 50.8503, 4.3517, 'Europe/Brussels'], ['Casablanca', 33.5731, -7.5898, 'Africa/Casablanca'], ['Alger', 36.7538, 3.0588, 'Africa/Algiers'], ['Tunis', 36.8065, 10.1815, 'Africa/Tunis']];
const Qb = { pos: store.get('qpos', null), heading: null, acc: null, rot: 0, listening: false, aligned: false };
function renderQibla() {
  cur = { view: 'qibla', s: 0 }; renderNav('qibla');
  const p = Qb.pos, b = p ? qiblaBearing(p.lat, p.lon) : null;
  $('#app').innerHTML = `
  <header class="top zel"><div class="row">
    <h1>Qibla<small>${p ? esc(p.label || 'Ma position') : 'Direction de la Kaaba'}</small></h1>
    <button class="ibtn" data-a="settings" aria-label="Réglages">${ic('gear')}</button>
  </div></header>
  <main class="qmain">
    <div class="compass" id="compass">
      <div class="phone-mark"></div>
      <div class="dial" id="dial" style="transform:rotate(${Qb.rot}deg)">
        <svg viewBox="0 0 300 300" aria-hidden="true">
          <circle cx="150" cy="150" r="146" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/>
          <circle cx="150" cy="150" r="122" fill="none" stroke="var(--surface2)" stroke-width="18"/>
          ${Array.from({ length: 72 }, (_, i) => { const a = i * 5, L = i % 18 === 0 ? 14 : (i % 6 === 0 ? 9 : 5); return `<line x1="150" y1="${8}" x2="150" y2="${8 + L}" stroke="var(--muted)" stroke-width="${i % 18 === 0 ? 2.5 : 1.2}" transform="rotate(${a} 150 150)"/>`; }).join('')}
          ${[['N', 0], ['E', 90], ['S', 180], ['O', 270]].map(([l, a]) => `<text x="150" y="44" text-anchor="middle" font-size="17" font-weight="700" fill="${l === 'N' ? 'var(--pink)' : 'var(--ink)'}" transform="rotate(${a} 150 150)" font-family="Quicksand,sans-serif">${l}</text>`).join('')}
          <path d="M150 66 l9 22 22 9 -22 9 -9 22 -9 -22 -22 -9 22 -9z" fill="var(--surface2)"/>
          ${b != null ? `<g transform="rotate(${b} 150 150)">
            <line x1="150" y1="150" x2="150" y2="62" stroke="var(--hl-line)" stroke-width="4" stroke-linecap="round"/>
            <g transform="translate(150 40)"><rect x="-15" y="-15" width="30" height="30" rx="3" fill="#1a1a1a"/><rect x="-15" y="-7" width="30" height="5" fill="#d4af37"/></g>
          </g>` : ''}
          <circle cx="150" cy="150" r="7" fill="var(--hl-line)"/>
        </svg>
      </div>
    </div>
    <div class="qinfo" id="qinfo"></div>
    <div class="qact">
      ${!Qb.listening ? `<button class="btn" data-a="q-start">${ic('compass')} ${p ? 'Activer la boussole' : 'Localiser et activer la boussole'}</button>` : ''}
      <button class="btn ghost" data-a="q-locate">${ic('pin')} ${p ? 'Mettre à jour ma position' : 'Utiliser ma position'}</button>
      <details class="qcity"><summary>Choisir une ville à la place</summary>
        <div class="chipsx wrap">${CITIES.map(([n], i) => `<button class="pill" data-city="${i}">${n}</button>`).join('')}</div></details>
    </div>
  </main>`;
  qUpdate();
}
function qUpdate() {
  const info = $('#qinfo'); if (!info) return;
  const p = Qb.pos, dial0 = $('#dial');
  if (Qb.heading != null && dial0) {
    // rotation continue (évite le saut 359° → 0°)
    const delta = ((-Qb.heading - Qb.rot) % 360 + 540) % 360 - 180;
    Qb.rot += delta; dial0.style.transform = `rotate(${Qb.rot}deg)`;
  }
  if (!p) { info.innerHTML = `<p class="qbig">Position inconnue</p><p class="muted">Autorise la localisation pour calculer la direction de la qibla.</p>`; return; }
  const b = qiblaBearing(p.lat, p.lon), d = distKm(p.lat, p.lon);
  const h = Qb.heading;
  const diff = h == null ? null : (((b - h) % 360) + 540) % 360 - 180;
  const aligned = diff != null && Math.abs(diff) <= 4;
  if (aligned && !Qb.aligned) { try { navigator.vibrate?.(60); } catch {} }
  Qb.aligned = aligned;
  $('#compass')?.classList.toggle('aligned', aligned);
  info.innerHTML = `
    <p class="qbig">${aligned ? 'Tu es face à la qibla' : (diff == null ? `${Math.round(b)}° depuis le nord` : `Tourne ${diff > 0 ? 'à droite' : 'à gauche'} de ${Math.abs(Math.round(diff))}°`)}</p>
    <p class="muted">Qibla à ${Math.round(b)}° (nord géographique) · La Mecque à ${Math.round(d).toLocaleString('fr-FR')} km</p>
    ${h == null ? `<p class="muted">${Qb.listening ? 'En attente de la boussole… Bouge un peu le téléphone.' : 'Sans boussole : oriente le N du cadran vers le nord.'}</p>` : ''}
    ${Qb.acc != null && (Qb.acc < 0 || Qb.acc > 25) ? `<p class="warn">Boussole imprécise : fais un 8 avec le téléphone et éloigne-toi des objets métalliques.</p>` : ''}
    <p class="muted small">Tiens le téléphone à plat, écran vers le ciel.</p>`;
}
function onOrient(e) {
  let h = null;
  if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) { h = e.webkitCompassHeading; Qb.acc = e.webkitCompassAccuracy; }
  else if (e.absolute && e.alpha != null) h = (360 - e.alpha) % 360;
  if (h == null) return;
  const so = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  Qb.heading = (h + so + 360) % 360;
  if (cur.view === 'qibla') qUpdate();
}
async function qStart() {
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      const r = await DeviceOrientationEvent.requestPermission();
      if (r !== 'granted') { toast('Accès à la boussole refusé : la direction reste affichée en degrés'); if (!Qb.pos) qLocate(); return; }
    }
  } catch { toast('Boussole indisponible'); if (!Qb.pos) qLocate(); return; }
  if (!Qb.listening) {
    window.addEventListener('deviceorientationabsolute', onOrient);
    window.addEventListener('deviceorientation', onOrient);
    Qb.listening = true;
  }
  if (!Qb.pos) qLocate(); else renderQibla();
}
function qLocate() {
  if (!navigator.geolocation) return toast('Localisation indisponible');
  toast('Localisation…');
  navigator.geolocation.getCurrentPosition(p => {
    Qb.pos = { lat: p.coords.latitude, lon: p.coords.longitude, label: 'Ma position' };
    store.set('qpos', Qb.pos); if (cur.view === 'qibla') renderQibla();
  }, () => toast('Localisation refusée : choisis une ville'), { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
}

/* ---------- horaires de prière (algorithme PrayTimes) ---------- */
const PMETHODS = {
  uoif: { name: 'UOIF (12°)', fajr: 12, isha: 12 },
  angle15: { name: '15°', fajr: 15, isha: 15 },
  gmp: { name: 'Grande Mosquée de Paris (18°)', fajr: 18, isha: 18 },
  mwl: { name: 'Ligue islamique mondiale (18° / 17°)', fajr: 18, isha: 17 }
};
const PNAMES = [['fajr', 'Fajr', 'الفجر'], ['sunrise', 'Chourouk', 'الشروق'], ['dhuhr', 'Dhuhr', 'الظهر'], ['asr', 'Asr', 'العصر'], ['maghrib', 'Maghrib', 'المغرب'], ['isha', 'Icha', 'العشاء']];
const dsin = d => Math.sin(rad(d)), dcos = d => Math.cos(rad(d)), dtan = d => Math.tan(rad(d));
const darcsin = x => deg(Math.asin(x)), darccos = x => deg(Math.acos(x)), darctan2 = (y, x) => deg(Math.atan2(y, x)), darccot = x => deg(Math.atan(1 / x));
const fixAng = a => { a = a - 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; };
const fixHour = h => { h = h - 24 * Math.floor(h / 24); return h < 0 ? h + 24 : h; };
function sunPos(jd) {
  const D = jd - 2451545.0, g = fixAng(357.529 + 0.98560028 * D), q = fixAng(280.459 + 0.98564736 * D);
  const L = fixAng(q + 1.915 * dsin(g) + 0.020 * dsin(2 * g)), e = 23.439 - 0.00000036 * D;
  const RA = darctan2(dcos(e) * dsin(L), dcos(L)) / 15, eqt = q / 15 - fixHour(RA), decl = darcsin(dsin(e) * dsin(L));
  return { decl, eqt };
}
function julian(y, m, d) { if (m <= 2) { y -= 1; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
// renvoie les heures en UTC (décimales) pour la date civile y-m-d
function prayerTimesUTC(y, m, d, lat, lng, method) {
  const M = PMETHODS[method] || PMETHODS.uoif, jDate = julian(y, m, d) - lng / (15 * 24);
  const mid = t => { const e = sunPos(jDate + t).eqt; return fixHour(12 - e); };
  const angT = (angle, t, ccw) => { const dc = sunPos(jDate + t).decl, noon = mid(t);
    const T = darccos((-dsin(angle) - dsin(dc) * dsin(lat)) / (dcos(dc) * dcos(lat))) / 15; return noon + (ccw ? -T : T); };
  const asrT = (f, t) => { const dc = sunPos(jDate + t).decl; return angT(-darccot(f + dtan(Math.abs(lat - dc))), t); };
  // deux passes pour affiner
  let t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, maghrib: 18, isha: 18 };
  for (let k = 0; k < 2; k++) {
    const p = Object.fromEntries(Object.entries(t).map(([n, h]) => [n, h / 24]));
    t = { fajr: angT(M.fajr, p.fajr, true), sunrise: angT(0.833, p.sunrise, true), dhuhr: mid(p.dhuhr), asr: asrT(1, p.asr), maghrib: angT(0.833, p.maghrib), isha: angT(M.isha, p.isha) };
  }
  // hautes latitudes : méthode « angle » (portion de la nuit)
  const night = fixHour(t.sunrise - t.maghrib);
  const fp = M.fajr / 60 * night, ip = M.isha / 60 * night;
  if (isNaN(t.fajr) || fixHour(t.sunrise - t.fajr) > fp) t.fajr = t.sunrise - fp;
  if (isNaN(t.isha) || fixHour(t.isha - t.maghrib) > ip) t.isha = t.maghrib + ip;
  const out = {};
  for (const n in t) out[n] = t[n] - lng / 15;
  return out;
}
function prayerDates(y, m, d, pos, method) {
  const u = prayerTimesUTC(y, m, d, pos.lat, pos.lon, method), base = Date.UTC(y, m - 1, d);
  const out = {};
  for (const n in u) out[n] = new Date(base + Math.round(u[n] * 60) * 60000);
  return out;
}
const tzOf = pos => pos && pos.tz || Intl.DateTimeFormat().resolvedOptions().timeZone;
const fmtT = (dt, tz) => new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(dt);
function ymdIn(tz, dt = new Date()) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(dt).split('-').map(Number);
  return { y: p[0], m: p[1], d: p[2] };
}
function hijri(dt, tz) {
  for (const cal of ['islamic-umalqura', 'islamic-civil', 'islamic']) {
    try { const f = new Intl.DateTimeFormat('fr-FR-u-ca-' + cal, { day: 'numeric', month: 'long', year: 'numeric', timeZone: tz }); const r = f.format(dt); if (/\d/.test(r)) return r.replace(/\s?(AH|ap\. J\.-C\.|ère de l’Hégire|de l’Hégire)$/i, '') + ' H'; } catch {}
  }
  return '';
}
let ptTimer = null, ptMonth = null;
function nextPrayer(pos, method) {
  const tz = tzOf(pos), now = new Date(), t = ymdIn(tz, now);
  const today = prayerDates(t.y, t.m, t.d, pos, method);
  for (const [k] of PNAMES) { if (k === 'sunrise') continue; if (today[k] > now) return { k, at: today[k], today }; }
  const tm = new Date(Date.UTC(t.y, t.m - 1, t.d + 1)), n = prayerDates(tm.getUTCFullYear(), tm.getUTCMonth() + 1, tm.getUTCDate(), pos, method);
  return { k: 'fajr', at: n.fajr, today, tomorrow: true };
}
function renderPrayer() {
  cur = { view: 'priere', s: 0 }; renderNav('priere');
  clearInterval(ptTimer);
  const pos = Qb.pos, method = S.pmethod || 'uoif';
  if (!pos) {
    $('#app').innerHTML = `
    <header class="top zel"><div class="row"><h1>Prière<small>Horaires du jour</small></h1>
      <button class="ibtn" data-a="settings" aria-label="Réglages">${ic('gear')}</button></div></header>
    <main><div class="card set pt-empty"><div>
      <p class="qbig">Où es-tu ?</p><p class="muted">Les horaires dépendent de ta position. Elle est aussi utilisée pour la qibla.</p>
      <div class="qact"><button class="btn" data-a="pt-locate">${ic('pin')} Utiliser ma position</button></div>
      <p class="muted" style="margin-top:14px">Ou choisis une ville :</p>
      <div class="chipsx wrap">${CITIES.map(([n], i) => `<button class="pill" data-ptcity="${i}">${n}</button>`).join('')}</div>
    </div></div></main>`;
    return;
  }
  const tz = tzOf(pos), t = ymdIn(tz), today = prayerDates(t.y, t.m, t.d, pos, method);
  const dateFr = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz }).format(new Date());
  if (!ptMonth) ptMonth = { y: t.y, m: t.m };
  $('#app').innerHTML = `
  <header class="top zel"><div class="row">
    <h1>Prière<small>${esc(pos.label || 'Ma position')}</small></h1>
    <button class="ibtn" data-a="pt-place" aria-label="Changer de lieu">${ic('pin')}</button>
    <button class="ibtn" data-a="settings" aria-label="Réglages">${ic('gear')}</button>
  </div></header>
  <main>
    <div class="card pt-hero">
      <div class="pt-date"><b>${esc(dateFr)}</b><span lang="fr">${esc(hijri(new Date(), tz))}</span></div>
      <div class="pt-next" id="ptnext"></div>
    </div>
    <div class="card pt-list" id="ptlist">${PNAMES.map(([k, l, a]) => `
      <div class="pt-row ${k === 'sunrise' ? 'sun' : ''}" data-p="${k}">
        <span class="pt-ic">${ic(k === 'sunrise' ? 'sunrise' : (k === 'fajr' || k === 'isha' ? 'moon' : (k === 'maghrib' ? 'sunset' : 'sun')))}</span>
        <span class="pt-n"><b>${l}</b><small lang="ar">${a}</small></span>
        <span class="pt-t">${fmtT(today[k], tz)}</span>
      </div>`).join('')}
    </div>
    <div class="sec">Méthode de calcul</div>
    <div class="chipsx wrap">${Object.entries(PMETHODS).map(([k, m]) => `<button class="pill ${k === method ? 'on' : ''}" data-pm="${k}">${esc(m.name)}</button>`).join('')}</div>
    <p class="muted small" style="margin-top:6px">Seuls Fajr et Icha changent selon la méthode. Pour la prière en commun, suis le calendrier de ta mosquée.</p>
    <div class="sec">Calendrier du mois</div>
    <div class="card pt-cal" id="ptcal"></div>
  </main>`;
  drawMonth(); ptTick(); ptTimer = setInterval(ptTick, 1000);
}
function ptTick() {
  if (cur.view !== 'priere') { clearInterval(ptTimer); return; }
  const pos = Qb.pos; if (!pos) return;
  const method = S.pmethod || 'uoif', n = nextPrayer(pos, method), el = $('#ptnext'); if (!el) return;
  const ms = n.at - new Date(), h = Math.floor(ms / 3600000), mi = Math.floor(ms % 3600000 / 60000), se = Math.floor(ms % 60000 / 1000);
  const nm = PNAMES.find(p => p[0] === n.k);
  el.innerHTML = `<span class="muted">Prochaine prière</span><b>${nm[1]} <small lang="ar">${nm[2]}</small></b>
    <span class="pt-cd">${h > 0 ? h + ' h ' : ''}${String(mi).padStart(h > 0 ? 2 : 1, '0')} min ${String(se).padStart(2, '0')} s</span>
    <span class="muted">à ${fmtT(n.at, tzOf(pos))}${n.tomorrow ? ' (demain)' : ''}</span>`;
  document.querySelectorAll('.pt-row').forEach(r => r.classList.toggle('next', !n.tomorrow && r.dataset.p === n.k));
  if (n.tomorrow) document.querySelector('.pt-row[data-p=fajr]')?.classList.remove('next');
}
function drawMonth() {
  const el = $('#ptcal'), pos = Qb.pos; if (!el || !pos) return;
  const method = S.pmethod || 'uoif', tz = tzOf(pos), t = ymdIn(tz), { y, m } = ptMonth;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const title = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 15)));
  let rows = '';
  for (let d = 1; d <= days; d++) {
    const p = prayerDates(y, m, d, pos, method), isT = y === t.y && m === t.m && d === t.d;
    const wd = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d))).replace('.', '');
    rows += `<tr class="${isT ? 'today' : ''}"><td class="dd">${wd} ${d}</td>${PNAMES.map(([k]) => `<td>${fmtT(p[k], tz)}</td>`).join('')}</tr>`;
  }
  el.innerHTML = `<div class="pt-mh"><button class="ibtn" data-a="pt-prev" aria-label="Mois précédent">${ic('back')}</button><b>${esc(title)}</b>
    <button class="ibtn" data-a="pt-next" aria-label="Mois suivant" style="transform:scaleX(-1)">${ic('back')}</button></div>
    <div class="scroll"><table><thead><tr><th>Jour</th>${PNAMES.map(([, l]) => `<th>${l}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const tr = el.querySelector('tr.today'), sc = el.querySelector('.scroll'); if (tr && sc) sc.scrollTop = Math.max(0, tr.offsetTop - 80);
}
function ptLocate() {
  if (!navigator.geolocation) return toast('Localisation indisponible');
  toast('Localisation…');
  navigator.geolocation.getCurrentPosition(p => {
    Qb.pos = { lat: p.coords.latitude, lon: p.coords.longitude, label: 'Ma position' };
    store.set('qpos', Qb.pos); if (cur.view === 'priere') renderPrayer();
  }, () => toast('Localisation refusée : choisis une ville'), { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
}

/* ---------- guide islamique ---------- */
let GD = null;
async function loadGuide() { if (!GD) GD = await (await fetch('data/guide.json')).json(); return GD; }
const rich = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
function blockHTML(b) {
  switch (b.t) {
    case 'p': return `<p class="gp">${rich(b.x)}</p>`;
    case 'h': return `<h3 class="gh">${rich(b.x)}</h3>`;
    case 'steps': return `<ol class="gsteps">${b.items.map(x => `<li>${rich(x)}</li>`).join('')}</ol>`;
    case 'list': return `<ul class="glist">${b.items.map(x => `<li>${rich(x)}</li>`).join('')}</ul>`;
    case 'table': return `<div class="scroll gtable"><table><thead><tr>${b.head.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(x => `<td>${rich(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'box': {
      const K = { proof: ['quote', 'Preuve'], diff: ['scale', 'Différences entre les écoles'], info: ['info', 'À savoir'] }[b.k];
      return `<div class="gbox ${b.k}"><div class="gbh">${ic(K[0])}<b>${K[1]}</b></div>
        ${b.x.split('\n').map(l => `<p>${rich(l)}</p>`).join('')}${b.ref ? `<p class="gref">${esc(b.ref)}</p>` : ''}</div>`;
    }
    case 'rec': return `<div class="grec">
      <div class="ayah-top"><b class="dkt">${esc(b.title)}</b><span class="sp"></span></div>
      <p class="ar dkar" lang="ar">${esc(b.ar)}</p>
      ${S.dkTr ? `<p class="tr">${esc(b.tr)}</p>` : ''}
      ${S.dkFr ? `<p class="fr">${esc(b.fr)}</p>` : ''}
      ${b.note ? `<p class="dknote">${rich(b.note)}</p>` : ''}
      ${b.src ? `<p class="gref">${esc(b.src)}</p>` : ''}</div>`;
  }
  return '';
}
async function renderGuide() {
  await loadGuide();
  cur = { view: 'guide', s: 0 }; renderNav('guide');
  $('#app').innerHTML = `
  <header class="top zel"><div class="row">
    <h1>Guide<small>Les bases de la pratique, avec les preuves</small></h1>
    <button class="ibtn" data-a="settings" aria-label="Réglages">${ic('gear')}</button>
  </div></header>
  <main>
    <div class="list">${GD.sections.map(s => `<button class="item gitem" data-go="guide/${s.id}">
      <span class="cic">${ic(s.icon)}</span>
      <span class="mid"><span class="n1">${esc(s.name)}</span><br><span class="n2">${esc(s.sub)} · ${s.chapters.length} fiches</span></span>
      <span class="chev">${ic('back')}</span></button>`).join('')}</div>
    <p class="muted small gfoot">Les différences entre les quatre écoles (hanafite, malikite, chaféite, hanbalite) sont signalées dans les encadrés. Pour une question précise sur ta pratique, demande à un savant ou à l'imam de ta mosquée.</p>
  </main>`;
}
async function renderGuideSection(sid, cid) {
  await loadGuide();
  const sec = GD.sections.find(s => s.id === sid); if (!sec) return go('guide');
  renderNav('guide');
  if (!cid) {
    cur = { view: 'guidesec', s: 0 };
    $('#app').innerHTML = `
    <header class="top zel sticky rhead"><div class="row">
      <button class="ibtn" data-go="guide" aria-label="Retour">${ic('back')}</button>
      <div class="mid"><b>${esc(sec.name)}</b><span>${esc(sec.sub)}</span></div><span class="ibtn"></span></div></header>
    <main><div class="list">${sec.chapters.map((c, i) => `<button class="item" data-go="guide/${sec.id}/${c.id}">
      <span class="star"><span>${i + 1}</span></span><span class="mid"><span class="n1">${esc(c.title)}</span></span>
      <span class="chev">${ic('back')}</span></button>`).join('')}</div></main>`;
    return;
  }
  const i = sec.chapters.findIndex(c => c.id === cid); if (i < 0) return go('guide/' + sid);
  const ch = sec.chapters[i], prev = sec.chapters[i - 1], next = sec.chapters[i + 1];
  cur = { view: 'guidech', s: 0, gs: sid, gc: cid };
  $('#app').innerHTML = `
  <header class="top zel sticky rhead"><div class="row">
    <button class="ibtn" data-go="guide/${sec.id}" aria-label="Retour">${ic('back')}</button>
    <div class="mid"><b>${esc(ch.title)}</b><span>${esc(sec.name)} · ${i + 1}/${sec.chapters.length}</span></div><span class="ibtn"></span></div></header>
  <main class="gmain">
    ${ch.blocks.map(blockHTML).join('')}
    <div class="navs">
      ${prev ? `<button class="btn ghost" data-go="guide/${sec.id}/${prev.id}">${ic('back')} Précédent</button>` : '<span></span>'}
      ${next ? `<button class="btn green" data-go="guide/${sec.id}/${next.id}">Suivant ›</button>` : `<button class="btn green" data-go="guide">Retour au guide</button>`}
    </div>
  </main>`;
}

/* ---------- événements ---------- */
document.addEventListener('click', async e => {
  const w = e.target.closest('.ayah .w');
  if (w) return wordTap(w);
  const g = e.target.closest('[data-go]');
  if (g) { closeSheet(); return go(g.dataset.go); }
  const dkc = e.target.closest('.dk');
  if (dkc && !e.target.closest('[data-a]')) { if (Date.now() - tapDone < 800) return; return dkTap(dkc); }
  const tbp = e.target.closest('[data-tbp]');
  if (tbp) { tb.p = +tbp.dataset.tbp; tb.n = 0; store.set('tb', tb); return renderTasbih(); }
  const tbt = e.target.closest('[data-tbt]');
  if (tbt) { tb.t = +tbt.dataset.tbt; store.set('tb', tb); return tbDraw(); }
  const city = e.target.closest('[data-city]');
  if (city) { const [n, la, lo, tz] = CITIES[+city.dataset.city]; Qb.pos = { lat: la, lon: lo, label: n, tz }; store.set('qpos', Qb.pos); return renderQibla(); }
  const ptc = e.target.closest('[data-ptcity]');
  if (ptc) { const [n, la, lo, tz] = CITIES[+ptc.dataset.ptcity]; Qb.pos = { lat: la, lon: lo, label: n, tz }; store.set('qpos', Qb.pos); closeSheet(); return renderPrayer(); }
  const pm = e.target.closest('[data-pm]');
  if (pm) { S.pmethod = pm.dataset.pm; saveS(); const y = window.scrollY; renderPrayer(); window.scrollTo(0, y); return; }
  const tab = e.target.closest('[data-tab]');
  if (tab) { homeTab = tab.dataset.tab; store.set('tab', homeTab); document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b === tab)); return renderTab(); }
  const q = e.target.closest('[data-q]');
  if (q) { const r = RUB[+q.dataset.q - 1]; return go(`s/${r[0]}/${r[1]}`); }
  const fc = e.target.closest('[data-font]');
  if (fc) { S[TXT[fc.dataset.font].f] = fc.dataset.v; saveS(); fc.parentElement.querySelectorAll('[data-font]').forEach(x => x.setAttribute('aria-pressed', x === fc)); return; }
  const cc = e.target.closest('[data-col]');
  if (cc) { S[TXT[cc.dataset.col].c] = cc.dataset.v; saveS(); const box = cc.closest('.swatches'); box.querySelectorAll('.sw-c').forEach(x => x.setAttribute('aria-pressed', x === cc)); return; }
  const th = e.target.closest('[data-theme-set]');
  if (th) { S.theme = th.dataset.themeSet; saveS(); const y = window.scrollY; renderSettings(); window.scrollTo(0, y); return; }
  const rc = e.target.closest('[data-rec]');
  if (rc) { S.reciter = rc.dataset.rec; saveS(); document.querySelectorAll('[data-rec]').forEach(b => b.setAttribute('aria-checked', b === rc)); if (P.s) renderPlayer(); return; }
  const rt = e.target.closest('[data-rate]');
  if (rt) { setRate(+rt.dataset.rate); document.querySelectorAll('[data-rate]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.rate === S.rate)); if (rt.closest('.sheet')) setTimeout(closeSheet, 180); return; }
  const b = e.target.closest('[data-a]'); if (!b || b.closest('#player')) return;
  const a = b.dataset.a, s = +b.dataset.s, v = +b.dataset.v;
  switch (a) {
    case 'close': return;
    case 'settings': return go('reglages');
    case 'search': return go('recherche');
    case 'back': return navCount > 0 ? history.back() : go('');
    case 'resume': return go(`s/${last.s}/${last.v}`);
    case 'newkhatm': read = new Uint8Array(780); store.set('read', ''); khatms++; store.set('khatms', khatms); toast('Nouveau khatm commencé'); return renderHome();
    case 'resetk': sheet(`<h3>Remettre la progression à zéro ?</h3><div class="sub">Les versets marqués comme lus seront effacés. Favoris et notes sont conservés.</div>
      <div class="row2"><button class="btn ghost" data-a="close2">Annuler</button><button class="btn" data-a="resetk2">Remettre à zéro</button></div>`); return;
    case 'close2': return closeSheet();
    case 'resetk2': read = new Uint8Array(780); store.set('read', ''); closeSheet(); toast('Progression remise à zéro'); return renderSettings();
    case 'playfrom': { if (P.on && P.s === cur.s && !audio.paused) return audio.pause(); return playVerse(cur.s, topVerse(), true); }
    case 'dl': return downloadSurah(+b.dataset.s);
    case 'deldl': await deleteDownload(b.dataset.r, s); toast('Audio supprimé'); return renderDls();
    case 'verse': return verseSheet(cur.s, +b.closest('.ayah').dataset.v);
    case 'vsound': {
      const vv = +b.closest('.ayah').dataset.v;
      if (P.on && P.s === cur.s && P.v === vv) { if (audio.paused) audio.play(); else audio.pause(); return; }
      return playVerse(cur.s, vv, false);
    }
    case 'vplay1': closeSheet(); return playVerse(s, v, false);
    case 'vplayc': closeSheet(); return playVerse(s, v, true);
    case 'vfav': { const k = s + ':' + v; if (favs[k]) delete favs[k]; else favs[k] = Date.now(); store.set('favs', favs); closeSheet(); toast(favs[k] ? 'Ajouté aux favoris' : 'Retiré des favoris'); return refreshVerse(s, v); }
    case 'vnote': return noteSheet(s, v);
    case 'rate': return rateSheet();
    case 'mark': return setMark(cur.s, topVerse());
    case 'vmark': closeSheet(); return setMark(s, v);
    case 'mdel': {
      const old = marks[s]?.v; delete marks[s]; store.set('marks', marks); closeSheet(); toast('Signet retiré');
      if (cur.view === 'home') return renderHome();
      updMarkBtn(); if (old) refreshVerse(s, old); return;
    }
    case 'nsave': { const k = s + ':' + v, t = $('#nt').value.trim(); if (t) notes[k] = { t, d: Date.now() }; else delete notes[k]; store.set('notes', notes); closeSheet(); toast('Note enregistrée'); return refreshVerse(s, v); }
    case 'ndel': delete notes[s + ':' + v]; store.set('notes', notes); closeSheet(); toast('Note supprimée'); return refreshVerse(s, v);
    case 'vcopy': {
      const t = cache.get(s)[v - 1];
      try { await navigator.clipboard.writeText(`${t[0].join(' ')}\n\n${t[3]}\n— ${SUR[s - 1].name} (${SUR[s - 1].fr}), verset ${v}`); toast('Verset copié'); } catch { toast('Copie impossible'); }
      return closeSheet();
    }
    case 'export': return exportData();
    case 'sblogin': return sbLogin();
    case 'sbsync': return syncNow(true);
    case 'sbout': auth = null; store.set('auth', null); toast('Déconnectée (les données restent sur cet appareil)'); return renderSyncCard();
    case 'dk-hide-tr': case 'dk-show-tr': case 'dk-hide-fr': case 'dk-show-fr': {
      const card = b.closest('.dk'), y = card ? card.getBoundingClientRect().top : 0, id = card?.id;
      if (a.endsWith('tr')) S.dkTr = a.includes('show'); else S.dkFr = a.includes('show');
      saveS();
      if (cur.view === 'dhikrcat') { const c = AD.cats.find(x => x.id === cur.cat); $('#dklist').innerHTML = c.items.map(dhikrItemHTML).join(''); }
      const nv = id && document.getElementById(id); if (nv) window.scrollBy(0, nv.getBoundingClientRect().top - y);
      return;
    }
    case 'dk-reset': { const id = b.closest('.dk').dataset.id; delete dkCounts()[id]; dkSave(); return dkRefresh(id); }
    case 'dk-resetall': { const c = AD.cats.find(x => x.id === cur.cat); const k = dkCounts(); c.items.forEach(i => delete k[i.id]); dkSave(); toast('Compteurs remis à zéro'); return renderDhikrCat(cur.cat); }
    case 'tb-tap': if (Date.now() - tapDone < 800) return; return tbTap();
    case 'tb-reset': tb.n = 0; store.set('tb', tb); return tbDraw();
    case 'q-start': return qStart();
    case 'q-locate': return qLocate();
    case 'pt-locate': closeSheet(); return ptLocate();
    case 'pt-place': return sheet(`<h3>Lieu des horaires</h3><div class="sub">Aussi utilisé pour la qibla.</div>
      <div class="acts"><button class="act" data-a="pt-locate">${ic('pin')} Utiliser ma position</button></div>
      <div class="chipsx wrap" style="margin-top:12px">${CITIES.map(([n], i) => `<button class="pill" data-ptcity="${i}">${n}</button>`).join('')}</div>`);
    case 'pt-prev': case 'pt-next': { let { y, m } = ptMonth; m += a === 'pt-next' ? 1 : -1; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } ptMonth = { y, m }; return drawMonth(); }
    case 'hide-tr': case 'show-tr': case 'hide-fr': case 'show-fr': {
      const anchor = b.closest('.ayah'), y = anchor.getBoundingClientRect().top;
      if (a.endsWith('tr')) S.translit = a.startsWith('show'); else S.trans = a.startsWith('show');
      saveS(); rerenderVerses();
      const nv = document.getElementById(anchor.id); if (nv) window.scrollBy(0, nv.getBoundingClientRect().top - y);
      return;
    }
  }
});
document.addEventListener('input', e => {
  const sz = e.target.dataset && e.target.dataset.size;
  if (sz) { S[TXT[sz].size] = +e.target.value; $('#vs-' + sz).textContent = e.target.value + ' px'; saveS(); }
  const cp = e.target.dataset && e.target.dataset.colpick;
  if (cp) { S[TXT[cp].c] = e.target.value; saveS(); const lab = e.target.closest('.pick'); lab.style.setProperty('--c', e.target.value); lab.closest('.swatches').querySelectorAll('.sw-c').forEach(x => x.setAttribute('aria-pressed', x === lab)); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'ctr') { S.translit = e.target.checked; saveS(); }
  if (e.target.id === 'cfr') { S.trans = e.target.checked; saveS(); }
  if (e.target.id === 'cdktr') { S.dkTr = e.target.checked; saveS(); }
  if (e.target.id === 'cdkfr') { S.dkFr = e.target.checked; saveS(); }
  if (e.target.id === 'imp' && e.target.files[0]) importData(e.target.files[0]);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
function updMarkBtn() { const mb = $('#markbtn'); if (mb) mb.innerHTML = ic(marks[cur.s] ? 'markF' : 'mark'); }
function setMark(s, v) {
  const old = marks[s]?.v;
  marks[s] = { v, t: Date.now() }; store.set('marks', marks);
  toast(`Signet placé · ${SUR[s - 1].name} ${v}`);
  updMarkBtn();
  if (old && old !== v) refreshVerse(s, old);
  refreshVerse(s, v);
}
let navCount = 0;
['gesturestart', 'gesturechange'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
window.addEventListener('hashchange', () => { navCount++; route(); });

/* ---------- démarrage ---------- */
(async () => {
  applySettings();
  P.chain = S.chain;
  try {
    META = await (await fetch('data/meta.json')).json();
    SUR = META.surahs; JUZ = META.juz; RUB = META.rub;
    route();
    syncNow(false);
  } catch {
    $('#app').innerHTML = '<div class="empty" style="padding-top:30vh">Impossible de charger les données.<br>Ouvre l’app une première fois avec une connexion.</div>';
  }
  if ('serviceWorker' in navigator) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) location.reload(); });
  }
})();
}
