const scope = self.registration.scope;
const prefix = 'kilometro-pwa:' + scope + ':';
const cacheName = prefix + '1';
const assets = ['index.html', 'style.css', 'app.js', 'model.js', 'icons.js', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'apple-icon.png', 'maskable.png'];
const urls = new Set(assets.map(file => new URL(file, scope).href));
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  await cache.addAll([...urls].map(url => new Request(url, { cache: 'reload' })));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  if (request.mode === 'navigate' && [scope, new URL('index.html', scope).href].includes(request.url.split('?')[0])) {
    event.respondWith(fetch(request).catch(async () => (await caches.open(cacheName)).match(new URL('index.html', scope).href)));
  } else if (urls.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(request)) || fetch(request)));
  }
});
