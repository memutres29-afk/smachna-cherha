// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-d115c6611b';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/core/boosters.js?v=d115c6611b","src/core/difficulty.js?v=d115c6611b","src/core/generator.js?v=d115c6611b","src/core/hint.js?v=d115c6611b","src/core/level.js?v=d115c6611b","src/core/meta.js?v=d115c6611b","src/core/referral.js?v=d115c6611b","src/core/rng.js?v=d115c6611b","src/core/shapes.js?v=d115c6611b","src/core/sim.js?v=d115c6611b","src/core/stars.js?v=d115c6611b","src/core/themes.js?v=d115c6611b","src/core/tunes.js?v=d115c6611b","src/core/tutorial.js?v=d115c6611b","src/core/validation.js?v=d115c6611b","src/core/weekly.js?v=d115c6611b","src/main.js?v=d115c6611b","src/platform/online.js?v=d115c6611b","src/platform/storage.js?v=d115c6611b","src/platform/telegram.js?v=d115c6611b","src/screens/album.js?v=d115c6611b","src/screens/boot.js?v=d115c6611b","src/screens/dialog.js?v=d115c6611b","src/screens/forge.js?v=d115c6611b","src/screens/game.js?v=d115c6611b","src/screens/how-to-play.js?v=d115c6611b","src/screens/invite.js?v=d115c6611b","src/screens/level-map.js?v=d115c6611b","src/screens/lose.js?v=d115c6611b","src/screens/menu.js?v=d115c6611b","src/screens/settings.js?v=d115c6611b","src/screens/shop.js?v=d115c6611b","src/screens/story.js?v=d115c6611b","src/screens/top.js?v=d115c6611b","src/screens/win.js?v=d115c6611b","src/styles/game.css?v=d115c6611b","src/styles/life.css?v=d115c6611b","src/styles/meta.css?v=d115c6611b","src/styles/responsive.css?v=d115c6611b","src/styles/tokens.css?v=d115c6611b","src/ui/animation.js?v=d115c6611b","src/ui/audio.js?v=d115c6611b","src/ui/avatars.js?v=d115c6611b","src/ui/belt-skins.js?v=d115c6611b","src/ui/coach.js?v=d115c6611b","src/ui/effects.js?v=d115c6611b","src/ui/foods/set-a.js?v=d115c6611b","src/ui/foods/set-a2.js?v=d115c6611b","src/ui/foods/set-b.js?v=d115c6611b","src/ui/foods/set-b2.js?v=d115c6611b","src/ui/foods.js?v=d115c6611b","src/ui/icons.js?v=d115c6611b","src/ui/input.js?v=d115c6611b","src/ui/juice.js?v=d115c6611b","src/ui/menu-art.js?v=d115c6611b","src/ui/music.js?v=d115c6611b","src/ui/price.js?v=d115c6611b","src/ui/render.js?v=d115c6611b","src/ui/scenes.js?v=d115c6611b","src/ui/story-art.js?v=d115c6611b","src/ui/wipe.js?v=d115c6611b"];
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
