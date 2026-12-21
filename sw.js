const CACHE_NAME = 'cbpla-scout-v4-1-1';
const CORE_ASSETS = ['./', './index.html', './datos_base.js', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(CORE_ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'api.github.com') return;
  if (url.pathname.endsWith('partidos.json') || url.pathname.endsWith('partidos_balear.json') || url.pathname.endsWith('index.html') || url.pathname.endsWith('datos_base.js') || url.pathname.includes('/logos/') || req.mode === 'navigate') {
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then(res => {
        if (res && res.ok) { const cl = res.clone(); caches.open(CACHE_NAME).then(c => c.put(req, cl)); }
        return res;
      }).catch(() => caches.match(req).then(c => c || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(cached => {
      const nf = fetch(req).then(res => {
        if (res && res.ok) { const cl = res.clone(); caches.open(CACHE_NAME).then(c => c.put(req, cl)); }
        return res;
      }).catch(() => cached);
      return cached || nf;
    })
  );
});
