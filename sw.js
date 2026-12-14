// GSO Kasa service worker: uygulama dosyalarını önbelleğe alır.
// Veriler önbelleğe ALINMAZ (Google'a giden istekler hiç dokunulmadan geçer).
const SURUM = 'gso-kasa-v1.2.1';
const DOSYALAR = ['./', 'index.html', 'config.js', 'manifest.json', 'gso-acilis.mp4',
  'icons/logo.png', 'icons/logo-yatay.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Önce internetten dene (güncel sürüm gelsin), yoksa önbellekten aç
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const kopya = r.clone(); caches.open(SURUM).then(c => c.put(e.request, kopya)); }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
