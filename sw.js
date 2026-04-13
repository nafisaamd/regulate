const CACHE = 'regulate-v2';
const ASSETS = ['./', './index.html', './manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS).catch(()=>{})));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).catch(() => caches.match('./index.html')))
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window'}).then(list => {
    if (list.length) return list[0].focus();
    return clients.openWindow('./');
  }));
});

// Receive scheduled notification requests from the app
self.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'SCHEDULE_NOTIFICATION') return;
  const { title, body, delay } = e.data;
  setTimeout(() => {
    self.registration.showNotification(title, {
      body,
      icon: './icon.svg',
      tag: 'regulate-reminder',
      renotify: true,
      vibrate: [100, 50, 100],
    });
  }, delay);
});
