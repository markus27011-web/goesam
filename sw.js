// Service Worker der GÖSAM-Startseite: speichert nur die Startseite und die Icons, nie Kalenderdaten.
const CACHE = 'goesam-start-v1';           // bei jeder neuen Version hochzählen
const DATEIEN = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;   // Google-App nie aus dem Speicher
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
