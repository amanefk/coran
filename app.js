'use strict';
{
/* ---------- utilitaires ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad3 = n => String(n).padStart(3, '0');
const store = {
  get(k, d) { try { const v = localStorage.getItem('cq.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('cq.' + k, JSON.stringify(v)); } catch {} }
};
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
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'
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
const DEF = { theme: 'auto', ar: 30, fr: 17, translit: false, trans: true, reciter: 'alafasy', chain: true };
let S = Object.assign({}, DEF, store.get('settings', {}));
if (!RECITERS[S.reciter]) S.reciter = DEF.reciter;
let favs = store.get('favs', {});      // "s:v" -> timestamp
let notes = store.get('notes', {});    // "s:v" -> {t, d}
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

function applySettings() {
  let t = S.theme;
  if (t === 'auto') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
  document.documentElement.style.setProperty('--ar', S.ar + 'px');
  document.documentElement.style.setProperty('--fr', S.fr + 'px');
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
    <button class="ibtn" data-a="pclose" aria-label="Fermer le lecteur">${ic('close')}</button></div>`;
}
$('#player').addEventListener('click', e => {
  const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
  if (a === 'ppp') { if (audio.paused) { if (P.on) audio.play(); else playVerse(P.s, P.v, P.chain); } else audio.pause(); }
  if (a === 'pnext') step(1);
  if (a === 'pprev') step(-1);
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
  if (h[0] === 's') return renderReader(+h[1] || 1, +h[2] || 0);
  if (h[0] === 'reglages') return renderSettings();
  if (h[0] === 'recherche') return renderSearch();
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
  cur = { view: 'home', s: 0 };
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
    lastSaveT = setTimeout(() => { last = { s, v: top }; store.set('last', last); }, 400);
  }, { rootMargin: '-80px 0px -55% 0px' });
  document.querySelectorAll('.ayah').forEach(a => io.observe(a));
}
function topVerse() {
  const els = document.querySelectorAll('.ayah');
  for (const e of els) if (e.getBoundingClientRect().bottom > 90) return +e.dataset.v;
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

/* ---------- réglages ---------- */
async function renderSettings() {
  cur = { view: 'settings', s: 0 };
  $('#app').innerHTML = `
  <header class="top zel sticky"><div class="row">
    <button class="ibtn" data-a="back" aria-label="Retour">${ic('back')}</button>
    <h1 style="text-align:center">Réglages</h1><span class="ibtn"></span></div></header>
  <main>
    <div class="sec">Apparence</div>
    <div class="card set">
      <div><div class="lbl">Thème</div><div class="seg">
        ${[['auto', 'Auto'], ['light', 'Clair'], ['dark', 'Sombre']].map(([k, l]) => `<button data-theme-set="${k}" aria-pressed="${S.theme === k}">${l}</button>`).join('')}</div></div>
      <div><label class="lbl" for="rar">Taille du texte arabe <small id="var">${S.ar} px</small></label>
        <input id="rar" type="range" min="22" max="52" step="1" value="${S.ar}">
        <div class="prev-ar" lang="ar">ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ</div></div>
      <div><label class="lbl" for="rfr">Taille du français <small id="vfr">${S.fr} px</small></label>
        <input id="rfr" type="range" min="14" max="26" step="1" value="${S.fr}">
        <div class="prev-fr">Louange à Allah, Seigneur de l'univers.</div></div>
      <div><div class="lbl"><span>Afficher la phonétique<br><small>Translittération sous le texte arabe</small></span>
        <label class="sw"><input type="checkbox" id="ctr" ${S.translit ? 'checked' : ''} aria-label="Afficher la phonétique"><i></i></label></div></div>
      <div><div class="lbl"><span>Afficher la traduction<br><small>Traduction française sous chaque verset</small></span>
        <label class="sw"><input type="checkbox" id="cfr" ${S.trans ? 'checked' : ''} aria-label="Afficher la traduction"><i></i></label></div></div>
    </div>
    <div class="sec">Récitateur</div>
    <div class="card set"><div role="radiogroup">
      ${Object.entries(RECITERS).filter(([k, r]) => !r.onlyFull || (qdcMap && qdcMap[k] != null)).map(([k, r]) => `<button class="rad" role="radio" data-rec="${k}" aria-checked="${S.reciter === k}"><i></i>${esc(r.name)}</button>`).join('')}
    </div></div>
    <div class="sec">Audio téléchargé</div>
    <div class="card set"><div id="dls"><span class="muted">Chargement…</span></div></div>
    <div class="sec">Mes données</div>
    <div class="card set">
      <div><div class="muted">Favoris, notes, progression et réglages restent sur ce téléphone. Exporte-les de temps en temps pour ne rien perdre.</div>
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
  const data = { app: 'mon-coran', version: 1, date: new Date().toISOString(), settings: S, favs, notes, last, khatms, read: store.get('read', '') };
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
    S = Object.assign({}, DEF, d.settings || {}); favs = d.favs || {}; notes = d.notes || {}; last = d.last || null; khatms = d.khatms || 0;
    store.set('settings', S); store.set('favs', favs); store.set('notes', notes); store.set('last', last); store.set('khatms', khatms); store.set('read', d.read || '');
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

/* ---------- événements ---------- */
document.addEventListener('click', async e => {
  const w = e.target.closest('.ayah .w');
  if (w) return wordTap(w);
  const g = e.target.closest('[data-go]');
  if (g) { closeSheet(); return go(g.dataset.go); }
  const tab = e.target.closest('[data-tab]');
  if (tab) { homeTab = tab.dataset.tab; store.set('tab', homeTab); document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b === tab)); return renderTab(); }
  const q = e.target.closest('[data-q]');
  if (q) { const r = RUB[+q.dataset.q - 1]; return go(`s/${r[0]}/${r[1]}`); }
  const th = e.target.closest('[data-theme-set]');
  if (th) { S.theme = th.dataset.themeSet; saveS(); document.querySelectorAll('[data-theme-set]').forEach(b => b.setAttribute('aria-pressed', b === th)); return; }
  const rc = e.target.closest('[data-rec]');
  if (rc) { S.reciter = rc.dataset.rec; saveS(); document.querySelectorAll('[data-rec]').forEach(b => b.setAttribute('aria-checked', b === rc)); if (P.s) renderPlayer(); return; }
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
    case 'nsave': { const k = s + ':' + v, t = $('#nt').value.trim(); if (t) notes[k] = { t, d: Date.now() }; else delete notes[k]; store.set('notes', notes); closeSheet(); toast('Note enregistrée'); return refreshVerse(s, v); }
    case 'ndel': delete notes[s + ':' + v]; store.set('notes', notes); closeSheet(); toast('Note supprimée'); return refreshVerse(s, v);
    case 'vcopy': {
      const t = cache.get(s)[v - 1];
      try { await navigator.clipboard.writeText(`${t[0].join(' ')}\n\n${t[3]}\n— ${SUR[s - 1].name} (${SUR[s - 1].fr}), verset ${v}`); toast('Verset copié'); } catch { toast('Copie impossible'); }
      return closeSheet();
    }
    case 'export': return exportData();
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
  if (e.target.id === 'rar') { S.ar = +e.target.value; $('#var').textContent = S.ar + ' px'; saveS(); }
  if (e.target.id === 'rfr') { S.fr = +e.target.value; $('#vfr').textContent = S.fr + ' px'; saveS(); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'ctr') { S.translit = e.target.checked; saveS(); }
  if (e.target.id === 'cfr') { S.trans = e.target.checked; saveS(); }
  if (e.target.id === 'imp' && e.target.files[0]) importData(e.target.files[0]);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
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
