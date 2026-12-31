const AWALAN = 'syatibiyyah-';
const CACHE = AWALAN + 'v2';
const BERKAS = ['./', './index.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BERKAS).then(() => c.add('./Syatibiyyah.pdf').catch(() => {}))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(n => n.startsWith(AWALAN) && n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Utamakan jaringan, pakai simpanan saat offline
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) {
          const salinan = res.clone();
          e.waitUntil(caches.open(CACHE).then(c => c.put(req, salinan)));
        }
        return res;
      })
      .catch(async () => (await caches.match(req)) ||
        (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))
  );
});
