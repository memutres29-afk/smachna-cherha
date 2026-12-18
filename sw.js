// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-a5e28adec6';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/core/boosters.js?v=a5e28adec6","src/core/difficulty.js?v=a5e28adec6","src/core/generator.js?v=a5e28adec6","src/core/hint.js?v=a5e28adec6","src/core/level.js?v=a5e28adec6","src/core/meta.js?v=a5e28adec6","src/core/referral.js?v=a5e28adec6","src/core/rng.js?v=a5e28adec6","src/core/shapes.js?v=a5e28adec6","src/core/sim.js?v=a5e28adec6","src/core/stars.js?v=a5e28adec6","src/core/themes.js?v=a5e28adec6","src/core/tunes.js?v=a5e28adec6","src/core/tutorial.js?v=a5e28adec6","src/core/validation.js?v=a5e28adec6","src/core/weekly.js?v=a5e28adec6","src/main.js?v=a5e28adec6","src/platform/storage.js?v=a5e28adec6","src/platform/telegram.js?v=a5e28adec6","src/screens/album.js?v=a5e28adec6","src/screens/boot.js?v=a5e28adec6","src/screens/dialog.js?v=a5e28adec6","src/screens/game.js?v=a5e28adec6","src/screens/how-to-play.js?v=a5e28adec6","src/screens/invite.js?v=a5e28adec6","src/screens/level-map.js?v=a5e28adec6","src/screens/lose.js?v=a5e28adec6","src/screens/menu.js?v=a5e28adec6","src/screens/settings.js?v=a5e28adec6","src/screens/shop.js?v=a5e28adec6","src/screens/story.js?v=a5e28adec6","src/screens/win.js?v=a5e28adec6","src/styles/game.css?v=a5e28adec6","src/styles/life.css?v=a5e28adec6","src/styles/meta.css?v=a5e28adec6","src/styles/responsive.css?v=a5e28adec6","src/styles/tokens.css?v=a5e28adec6","src/ui/animation.js?v=a5e28adec6","src/ui/audio.js?v=a5e28adec6","src/ui/avatars.js?v=a5e28adec6","src/ui/belt-skins.js?v=a5e28adec6","src/ui/coach.js?v=a5e28adec6","src/ui/effects.js?v=a5e28adec6","src/ui/foods/set-a.js?v=a5e28adec6","src/ui/foods/set-a2.js?v=a5e28adec6","src/ui/foods/set-b.js?v=a5e28adec6","src/ui/foods/set-b2.js?v=a5e28adec6","src/ui/foods.js?v=a5e28adec6","src/ui/icons.js?v=a5e28adec6","src/ui/input.js?v=a5e28adec6","src/ui/juice.js?v=a5e28adec6","src/ui/menu-art.js?v=a5e28adec6","src/ui/music.js?v=a5e28adec6","src/ui/render.js?v=a5e28adec6","src/ui/scenes.js?v=a5e28adec6","src/ui/story-art.js?v=a5e28adec6","src/ui/wipe.js?v=a5e28adec6"];
const PAGE_WAIT_MS = 4000;

self.addEventListener('install', e => {
  // addAll is all or nothing: a half-downloaded release is never used
  e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== NAME).map(k => caches.delete(k))))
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
