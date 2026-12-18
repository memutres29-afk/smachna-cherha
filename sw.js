// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-881484de7c';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/core/boosters.js?v=881484de7c","src/core/difficulty.js?v=881484de7c","src/core/generator.js?v=881484de7c","src/core/hint.js?v=881484de7c","src/core/level.js?v=881484de7c","src/core/meta.js?v=881484de7c","src/core/referral.js?v=881484de7c","src/core/rng.js?v=881484de7c","src/core/shapes.js?v=881484de7c","src/core/sim.js?v=881484de7c","src/core/stars.js?v=881484de7c","src/core/themes.js?v=881484de7c","src/core/tunes.js?v=881484de7c","src/core/tutorial.js?v=881484de7c","src/core/validation.js?v=881484de7c","src/core/weekly.js?v=881484de7c","src/main.js?v=881484de7c","src/platform/storage.js?v=881484de7c","src/platform/telegram.js?v=881484de7c","src/screens/album.js?v=881484de7c","src/screens/boot.js?v=881484de7c","src/screens/dialog.js?v=881484de7c","src/screens/game.js?v=881484de7c","src/screens/how-to-play.js?v=881484de7c","src/screens/invite.js?v=881484de7c","src/screens/level-map.js?v=881484de7c","src/screens/lose.js?v=881484de7c","src/screens/menu.js?v=881484de7c","src/screens/settings.js?v=881484de7c","src/screens/shop.js?v=881484de7c","src/screens/story.js?v=881484de7c","src/screens/win.js?v=881484de7c","src/styles/game.css?v=881484de7c","src/styles/life.css?v=881484de7c","src/styles/meta.css?v=881484de7c","src/styles/responsive.css?v=881484de7c","src/styles/tokens.css?v=881484de7c","src/ui/animation.js?v=881484de7c","src/ui/audio.js?v=881484de7c","src/ui/avatars.js?v=881484de7c","src/ui/belt-skins.js?v=881484de7c","src/ui/coach.js?v=881484de7c","src/ui/effects.js?v=881484de7c","src/ui/foods/set-a.js?v=881484de7c","src/ui/foods/set-a2.js?v=881484de7c","src/ui/foods/set-b.js?v=881484de7c","src/ui/foods/set-b2.js?v=881484de7c","src/ui/foods.js?v=881484de7c","src/ui/icons.js?v=881484de7c","src/ui/input.js?v=881484de7c","src/ui/juice.js?v=881484de7c","src/ui/menu-art.js?v=881484de7c","src/ui/music.js?v=881484de7c","src/ui/render.js?v=881484de7c","src/ui/scenes.js?v=881484de7c","src/ui/story-art.js?v=881484de7c","src/ui/wipe.js?v=881484de7c"];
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
