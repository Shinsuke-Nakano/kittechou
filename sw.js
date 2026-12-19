// kittechou offline: keep the app (not the notebook — that stays in this device's IndexedDB) so it opens without a network.
const CACHE = 'kittechou-v1';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const url = new URL(r.url);
  const page = r.mode === 'navigate';
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!page && !fonts && url.origin !== location.origin) return;
  const key = page ? './index.html' : r;
  // the newest copy when online (so updates arrive), the saved copy when not
  e.respondWith(fetch(r).then(res => {
    if (res.ok || res.type === 'opaque'){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
    return res;
  }).catch(() => caches.match(key).then(m => m || (page ? caches.match('./') : Response.error()))));
});
