// Retired: the network-first worker misbehaved in iOS web views (module requests failed with
// "main.js did not load"). This stub removes itself and every cache it created, and passes all
// requests straight to the network.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.map(k => caches.delete(k))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then(clients => clients.forEach(c => { try { c.navigate(c.url); } catch { /* ignore */ } }))
  );
});
