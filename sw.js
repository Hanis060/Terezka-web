/* Jen my dva – service worker
   Stránka se vždy bere čerstvá ze sítě (žádná stará verze z mezipaměti),
   bez internetu se ukáže poslední uložená. Fotky z img/ se ukládají pro rychlost. */
const C = 'jmd-v1';

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.addAll(['./', './index.html'])).catch(() => {}));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;

  if (r.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('.html')) {
    e.respondWith(
      fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' })
        .then(res => { const cp = res.clone(); caches.open(C).then(c => c.put('./index.html', cp)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  if (u.pathname.includes('/img/') || u.pathname.includes('/icons/')) {
    e.respondWith(
      caches.match(r).then(m => m || fetch(r).then(res => {
        const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); return res;
      }))
    );
  }
});
