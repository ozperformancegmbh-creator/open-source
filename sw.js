// Service Worker: speichert alle Dateien auf dem Gerät, damit die App auch ohne Internet läuft.
importScripts('asset-list.js');
const CACHE = 'pfotenfreunde-v1';
const KERN = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', 'vendor/three.module.min.js',
  'js/main.js', 'js/world.js', 'js/screens.js', 'js/ui.js', 'js/state.js', 'js/data.js', 'js/speech.js', 'js/audio.js', 'js/sprites.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([...KERN, ...self.ASSETS])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Erst das Netz versuchen (damit Aktualisierungen ankommen), sonst die gespeicherte Kopie nehmen.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const kopie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, kopie)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
