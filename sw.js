// Oblatas: service worker simples. Sempre busca a versão nova na internet; sem internet, mostra a última guardada.
const CACHE = 'oblatas-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('versao.txt')) return;
  e.respondWith(fetch(r).then(resp => {
    if (resp.ok) { const c = resp.clone(); caches.open(CACHE).then(ca => ca.put(r, c)); }
    return resp;
  }).catch(() => caches.match(r).then(m => m || caches.match('./'))));
});
