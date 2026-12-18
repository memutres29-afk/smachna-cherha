// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-3315839b2d';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/core/assist.js?v=3315839b2d","src/core/boosters.js?v=3315839b2d","src/core/difficulty.js?v=3315839b2d","src/core/generator.js?v=3315839b2d","src/core/hint.js?v=3315839b2d","src/core/level.js?v=3315839b2d","src/core/meta.js?v=3315839b2d","src/core/mood.js?v=3315839b2d","src/core/referral.js?v=3315839b2d","src/core/rng.js?v=3315839b2d","src/core/shapes.js?v=3315839b2d","src/core/sim.js?v=3315839b2d","src/core/stars.js?v=3315839b2d","src/core/themes.js?v=3315839b2d","src/core/tunes.js?v=3315839b2d","src/core/tutorial.js?v=3315839b2d","src/core/validation.js?v=3315839b2d","src/core/weekly.js?v=3315839b2d","src/main.js?v=3315839b2d","src/platform/online.js?v=3315839b2d","src/platform/storage.js?v=3315839b2d","src/platform/telegram.js?v=3315839b2d","src/screens/album.js?v=3315839b2d","src/screens/boot.js?v=3315839b2d","src/screens/dialog.js?v=3315839b2d","src/screens/forge.js?v=3315839b2d","src/screens/game.js?v=3315839b2d","src/screens/how-to-play.js?v=3315839b2d","src/screens/invite.js?v=3315839b2d","src/screens/level-map.js?v=3315839b2d","src/screens/lose.js?v=3315839b2d","src/screens/menu.js?v=3315839b2d","src/screens/settings.js?v=3315839b2d","src/screens/shop.js?v=3315839b2d","src/screens/story.js?v=3315839b2d","src/screens/top.js?v=3315839b2d","src/screens/win.js?v=3315839b2d","src/styles/game.css?v=3315839b2d","src/styles/life.css?v=3315839b2d","src/styles/meta.css?v=3315839b2d","src/styles/responsive.css?v=3315839b2d","src/styles/tokens.css?v=3315839b2d","src/ui/animation.js?v=3315839b2d","src/ui/audio.js?v=3315839b2d","src/ui/avatars.js?v=3315839b2d","src/ui/belt-skins.js?v=3315839b2d","src/ui/coach.js?v=3315839b2d","src/ui/effects.js?v=3315839b2d","src/ui/foods/set-a.js?v=3315839b2d","src/ui/foods/set-a2.js?v=3315839b2d","src/ui/foods/set-b.js?v=3315839b2d","src/ui/foods/set-b2.js?v=3315839b2d","src/ui/foods.js?v=3315839b2d","src/ui/icons.js?v=3315839b2d","src/ui/input.js?v=3315839b2d","src/ui/juice.js?v=3315839b2d","src/ui/kitchen.js?v=3315839b2d","src/ui/menu-art.js?v=3315839b2d","src/ui/music.js?v=3315839b2d","src/ui/price.js?v=3315839b2d","src/ui/render.js?v=3315839b2d","src/ui/scenes.js?v=3315839b2d","src/ui/story-art.js?v=3315839b2d","src/ui/wipe.js?v=3315839b2d"];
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
