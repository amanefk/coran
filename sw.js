// Service worker : met tout le texte en cache pour une lecture hors ligne.
const VERSION = 'coran-v14';
const SHELL = ['./', 'index.html', 'style.css', 'fonts.css', 'app.js', 'manifest.webmanifest', 'data/meta.json', 'data/fr.json', 'data/adhkar.json', 'data/guide.json', 'fonts/amiri-quran.woff2', 'fonts/lora-latin-400-italic.woff2', 'fonts/lora-latin-400-normal.woff2', 'fonts/lora-latin-500-italic.woff2', 'fonts/lora-latin-500-normal.woff2', 'fonts/quicksand-latin-500-normal.woff2', 'fonts/quicksand-latin-600-normal.woff2', 'fonts/quicksand-latin-700-normal.woff2', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable.png'];
const SURAHS = Array.from({length: 114}, (_, i) => `data/s/${i + 1}.json`);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.concat(SURAHS).map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // l'audio distant passe directement
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put('./', cp)); return r; }).catch(() => caches.match('./')));
    return;
  }
  // code de l'app : réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
  if (/\/(app\.js|style\.css|manifest\.webmanifest)$/.test(u.pathname)) {
    e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(e.request, cp)); } return r; })
      .catch(() => caches.match(e.request, {ignoreSearch: true})));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(e.request, cp)); }
    return r;
  })));
});
