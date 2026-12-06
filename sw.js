// Service Worker: speichert alle Dateien auf dem Gerät, damit die App auch ohne Internet läuft.
importScripts('asset-list.js');
const CACHE = 'pfotenfreunde-v2';
const KERN = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', 'vendor/three.module.min.js',
  'js/main.js', 'js/world.js', 'js/screens.js', 'js/ui.js', 'js/state.js', 'js/data.js', 'js/speech.js', 'js/audio.js', 'js/sprites.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([...KERN, ...self.ASSETS].map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Erst das Netz versuchen (damit Aktualisierungen ankommen). Antwortet es nicht schnell, hilft die gespeicherte Kopie.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const netz = fetch(e.request).then(r => {
    if (r.ok) { const kopie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, kopie)); }
    return r;
  });
  const lager = () => caches.match(e.request, { ignoreSearch: true });
  const warten = new Promise((_, nein) => setTimeout(nein, 3000));
  e.respondWith(Promise.race([netz, warten]).catch(() => lager().then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : netz))));
});
