// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-1cf60012ab';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/core/boosters.js?v=1cf60012ab","src/core/difficulty.js?v=1cf60012ab","src/core/generator.js?v=1cf60012ab","src/core/hint.js?v=1cf60012ab","src/core/level.js?v=1cf60012ab","src/core/meta.js?v=1cf60012ab","src/core/referral.js?v=1cf60012ab","src/core/rng.js?v=1cf60012ab","src/core/shapes.js?v=1cf60012ab","src/core/sim.js?v=1cf60012ab","src/core/stars.js?v=1cf60012ab","src/core/themes.js?v=1cf60012ab","src/core/tunes.js?v=1cf60012ab","src/core/tutorial.js?v=1cf60012ab","src/core/validation.js?v=1cf60012ab","src/core/weekly.js?v=1cf60012ab","src/main.js?v=1cf60012ab","src/platform/online.js?v=1cf60012ab","src/platform/storage.js?v=1cf60012ab","src/platform/telegram.js?v=1cf60012ab","src/screens/album.js?v=1cf60012ab","src/screens/boot.js?v=1cf60012ab","src/screens/dialog.js?v=1cf60012ab","src/screens/forge.js?v=1cf60012ab","src/screens/game.js?v=1cf60012ab","src/screens/how-to-play.js?v=1cf60012ab","src/screens/invite.js?v=1cf60012ab","src/screens/level-map.js?v=1cf60012ab","src/screens/lose.js?v=1cf60012ab","src/screens/menu.js?v=1cf60012ab","src/screens/settings.js?v=1cf60012ab","src/screens/shop.js?v=1cf60012ab","src/screens/story.js?v=1cf60012ab","src/screens/top.js?v=1cf60012ab","src/screens/win.js?v=1cf60012ab","src/styles/game.css?v=1cf60012ab","src/styles/life.css?v=1cf60012ab","src/styles/meta.css?v=1cf60012ab","src/styles/responsive.css?v=1cf60012ab","src/styles/tokens.css?v=1cf60012ab","src/ui/animation.js?v=1cf60012ab","src/ui/audio.js?v=1cf60012ab","src/ui/avatars.js?v=1cf60012ab","src/ui/belt-skins.js?v=1cf60012ab","src/ui/coach.js?v=1cf60012ab","src/ui/effects.js?v=1cf60012ab","src/ui/foods/set-a.js?v=1cf60012ab","src/ui/foods/set-a2.js?v=1cf60012ab","src/ui/foods/set-b.js?v=1cf60012ab","src/ui/foods/set-b2.js?v=1cf60012ab","src/ui/foods.js?v=1cf60012ab","src/ui/icons.js?v=1cf60012ab","src/ui/input.js?v=1cf60012ab","src/ui/juice.js?v=1cf60012ab","src/ui/menu-art.js?v=1cf60012ab","src/ui/music.js?v=1cf60012ab","src/ui/price.js?v=1cf60012ab","src/ui/render.js?v=1cf60012ab","src/ui/scenes.js?v=1cf60012ab","src/ui/story-art.js?v=1cf60012ab","src/ui/wipe.js?v=1cf60012ab"];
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
