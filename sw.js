// 先从网上取；3 秒没取到就用上次存下的，所以没网也能打开
const BOX = 'v1';
self.addEventListener('install', e => e.waitUntil(caches.open(BOX).then(c => c.addAll(['./', 'icon.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const name = u.origin + u.pathname;
  const net = fetch(name, { cache: 'no-store' }).then(async r => {
    if (r.ok) await (await caches.open(BOX)).put(name, r.clone());
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const old = await (await caches.open(BOX)).match(name);
    if (!old) return net;
    const slow = new Promise(r => setTimeout(r, 3000, old));
    return Promise.race([net.then(r => r.ok ? r : old, () => old), slow]);
  })());
});
