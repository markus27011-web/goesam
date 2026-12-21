// Service Worker der GÖSAM-Startseite: speichert nur die Startseite und die Icons, nie Kalender- oder Einkaufsdaten.
// Die Startseite selbst muss offline starten können (Einkauf ohne Netz); die Liste liegt im localStorage der Seite.
const CACHE = 'goesam-start-v2';           // bei jeder neuen Version hochzählen
const DATEIEN = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;   // Google-App nie aus dem Speicher
  // Zuerst aus dem Netz (damit Neuerungen ankommen); bei Funkloch nach 4 Sekunden die gespeicherte Startseite.
  const gespeichert = () => caches.match(e.request, { ignoreSearch: true });
  e.respondWith(new Promise(fertig => {
    let erledigt = false;
    const nimm = r => { if (!erledigt && r) { erledigt = true; fertig(r); } };
    const uhr = setTimeout(() => gespeichert().then(nimm), 4000);
    fetch(e.request).then(r => { clearTimeout(uhr); nimm(r); })
      .catch(() => { clearTimeout(uhr); gespeichert().then(r => r ? nimm(r) : nimm(Response.error())); });
  }));
});
