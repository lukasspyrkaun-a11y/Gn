// sw.js — Service Worker dla Centrala Mikołaja (PWA offline)
// Wgraj obok index.html, manifest.webmanifest, icon.svg.
// Przy aktualizacji index.html podbij C na 'centrala-v5', inaczej tablet zostanie na starej kopii.
const C = 'centrala-v4';

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(C)
      .then(c => c.addAll(['./', './index.html', './manifest.webmanifest', './icon.svg'])
        .catch(() => c.addAll(['./'])))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).then(n => {
      try { const cp = n.clone(); caches.open(C).then(c => c.put(e.request, cp)); } catch (_) {}
      return n;
    }).catch(() => caches.match('./index.html')))
  );
});
