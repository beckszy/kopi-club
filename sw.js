// Keeps the game working offline. Pages come from the network first, so your updates show up.
const CACHE = 'kopi-club-ecc92616';
const CDN = 'https://cdn.jsdelivr.net/npm/';
const PRE = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  CDN + 'three@0.170.0/build/three.module.min.js',
  CDN + 'pdfjs-dist@4.10.38/legacy/build/pdf.min.mjs',
  CDN + 'pdfjs-dist@4.10.38/legacy/build/pdf.worker.min.mjs',
  'https://fonts.googleapis.com/css2?family=Chakra+Petch:ital,wght@0,500;0,600;0,700;1,700&display=swap'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRE))); self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((keys) => Promise.all(keys.filter((k) => k.startsWith('kopi-club-') && k !== CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())));
const keep = (req, res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; };
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const library = req.url.startsWith(CDN) || url.hostname === 'fonts.gstatic.com' || url.hostname === 'fonts.googleapis.com';
  if (library) e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => keep(req, res))));
  else if (url.origin === location.origin) e.respondWith(fetch(req).then((res) => keep(req, res)).catch(() => caches.match(req, { ignoreSearch: true })));
});
