const cacheName = 'regulator-__VERSION__';
const files = JSON.parse('__PRECACHE__');
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('regulator-') && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.open(cacheName).then(cache => cache.match('/index.html'))));
  } else if (files.includes(url.pathname)) {
    event.respondWith(caches.open(cacheName).then(cache => cache.match(url.pathname)).then(hit => hit || fetch(event.request)));
  }
});
self.addEventListener('push', (event) => {
  if (!event.data) return;
  const item = event.data.json();
  event.waitUntil(self.registration.showNotification(item.title, {
    body: item.body, icon: '/icon-192.png', tag: item.id, data: { target: item.target },
  }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = event.notification.data?.target || 'today';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async clients => {
    if (!clients.length) return self.clients.openWindow('/?reminder=' + encodeURIComponent(target));
    clients[0].postMessage({ type: 'reminder', target });
    return clients[0].focus();
  }));
});
