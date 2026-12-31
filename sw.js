// Oblatas: service worker simples. Sempre busca a versão nova na internet; sem internet, mostra a última guardada.
const CACHE = 'oblatas-v2';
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

// Lembrete de oração (Web Push)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = {texto: e.data && e.data.text()}; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Irmãs Oblatas do Cenáculo', {
    body: d.texto || 'Hoje é dia de rezar pelo seu seminarista.', icon: 'img/app_192.png', badge: 'img/app_192.png',
    tag: d.tag || 'oracao', renotify: true, data: {url: d.url || './?rezar=1#rogo'}
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './#rogo', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(cs => {
    for (const c of cs) { if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
