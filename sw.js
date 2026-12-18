// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-31eba70f0b';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/fonts/README.txt?v=31eba70f0b","src/fonts/nunito-cyrillic.woff2?v=31eba70f0b","src/fonts/nunito-latin.woff2?v=31eba70f0b","src/main.js?v=31eba70f0b","src/styles/fonts.css?v=31eba70f0b","src/styles/game.css?v=31eba70f0b","src/styles/life.css?v=31eba70f0b","src/styles/meta.css?v=31eba70f0b","src/styles/responsive.css?v=31eba70f0b","src/styles/tokens.css?v=31eba70f0b"];
const PAGE_WAIT_MS = 4000;

self.addEventListener('install', e => {
  // addAll is all or nothing: a half-downloaded release is never used
  e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== NAME && (k.startsWith('sc-') || k.startsWith('foodgame'))).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const stored = () => caches.open(NAME).then(c => c.match(new URL('./', self.registration.scope).href));

function page(request) {
  const network = fetch(request.url, { cache: 'no-cache' }).then(r => (r.ok && !r.redirected ? r : fetch(request)));
  const late = new Promise(resolve => setTimeout(resolve, PAGE_WAIT_MS)).then(stored).then(r => r || network);
  return Promise.race([network, late]).catch(() => stored().then(r => r || Response.error()));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') { e.respondWith(page(req)); return; }
  e.respondWith(caches.open(NAME).then(c => c.match(req)).then(r => r || fetch(req)));
});
