// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-b3f86fa60e';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/core/boosters.js?v=b3f86fa60e","src/core/difficulty.js?v=b3f86fa60e","src/core/generator.js?v=b3f86fa60e","src/core/hint.js?v=b3f86fa60e","src/core/level.js?v=b3f86fa60e","src/core/meta.js?v=b3f86fa60e","src/core/referral.js?v=b3f86fa60e","src/core/rng.js?v=b3f86fa60e","src/core/shapes.js?v=b3f86fa60e","src/core/sim.js?v=b3f86fa60e","src/core/stars.js?v=b3f86fa60e","src/core/themes.js?v=b3f86fa60e","src/core/tunes.js?v=b3f86fa60e","src/core/tutorial.js?v=b3f86fa60e","src/core/validation.js?v=b3f86fa60e","src/core/weekly.js?v=b3f86fa60e","src/main.js?v=b3f86fa60e","src/platform/storage.js?v=b3f86fa60e","src/platform/telegram.js?v=b3f86fa60e","src/screens/album.js?v=b3f86fa60e","src/screens/boot.js?v=b3f86fa60e","src/screens/dialog.js?v=b3f86fa60e","src/screens/forge.js?v=b3f86fa60e","src/screens/game.js?v=b3f86fa60e","src/screens/how-to-play.js?v=b3f86fa60e","src/screens/invite.js?v=b3f86fa60e","src/screens/level-map.js?v=b3f86fa60e","src/screens/lose.js?v=b3f86fa60e","src/screens/menu.js?v=b3f86fa60e","src/screens/settings.js?v=b3f86fa60e","src/screens/shop.js?v=b3f86fa60e","src/screens/story.js?v=b3f86fa60e","src/screens/win.js?v=b3f86fa60e","src/styles/game.css?v=b3f86fa60e","src/styles/life.css?v=b3f86fa60e","src/styles/meta.css?v=b3f86fa60e","src/styles/responsive.css?v=b3f86fa60e","src/styles/tokens.css?v=b3f86fa60e","src/ui/animation.js?v=b3f86fa60e","src/ui/audio.js?v=b3f86fa60e","src/ui/avatars.js?v=b3f86fa60e","src/ui/belt-skins.js?v=b3f86fa60e","src/ui/coach.js?v=b3f86fa60e","src/ui/effects.js?v=b3f86fa60e","src/ui/foods/set-a.js?v=b3f86fa60e","src/ui/foods/set-a2.js?v=b3f86fa60e","src/ui/foods/set-b.js?v=b3f86fa60e","src/ui/foods/set-b2.js?v=b3f86fa60e","src/ui/foods.js?v=b3f86fa60e","src/ui/icons.js?v=b3f86fa60e","src/ui/input.js?v=b3f86fa60e","src/ui/juice.js?v=b3f86fa60e","src/ui/menu-art.js?v=b3f86fa60e","src/ui/music.js?v=b3f86fa60e","src/ui/price.js?v=b3f86fa60e","src/ui/render.js?v=b3f86fa60e","src/ui/scenes.js?v=b3f86fa60e","src/ui/story-art.js?v=b3f86fa60e","src/ui/wipe.js?v=b3f86fa60e"];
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
