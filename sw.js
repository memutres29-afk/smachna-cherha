// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-e606d0d689';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/core/boosters.js?v=e606d0d689","src/core/difficulty.js?v=e606d0d689","src/core/generator.js?v=e606d0d689","src/core/hint.js?v=e606d0d689","src/core/level.js?v=e606d0d689","src/core/meta.js?v=e606d0d689","src/core/referral.js?v=e606d0d689","src/core/rng.js?v=e606d0d689","src/core/shapes.js?v=e606d0d689","src/core/sim.js?v=e606d0d689","src/core/stars.js?v=e606d0d689","src/core/themes.js?v=e606d0d689","src/core/tunes.js?v=e606d0d689","src/core/tutorial.js?v=e606d0d689","src/core/validation.js?v=e606d0d689","src/core/weekly.js?v=e606d0d689","src/main.js?v=e606d0d689","src/platform/online.js?v=e606d0d689","src/platform/storage.js?v=e606d0d689","src/platform/telegram.js?v=e606d0d689","src/screens/album.js?v=e606d0d689","src/screens/boot.js?v=e606d0d689","src/screens/dialog.js?v=e606d0d689","src/screens/forge.js?v=e606d0d689","src/screens/game.js?v=e606d0d689","src/screens/how-to-play.js?v=e606d0d689","src/screens/invite.js?v=e606d0d689","src/screens/level-map.js?v=e606d0d689","src/screens/lose.js?v=e606d0d689","src/screens/menu.js?v=e606d0d689","src/screens/settings.js?v=e606d0d689","src/screens/shop.js?v=e606d0d689","src/screens/story.js?v=e606d0d689","src/screens/top.js?v=e606d0d689","src/screens/win.js?v=e606d0d689","src/styles/game.css?v=e606d0d689","src/styles/life.css?v=e606d0d689","src/styles/meta.css?v=e606d0d689","src/styles/responsive.css?v=e606d0d689","src/styles/tokens.css?v=e606d0d689","src/ui/animation.js?v=e606d0d689","src/ui/audio.js?v=e606d0d689","src/ui/avatars.js?v=e606d0d689","src/ui/belt-skins.js?v=e606d0d689","src/ui/coach.js?v=e606d0d689","src/ui/effects.js?v=e606d0d689","src/ui/foods/set-a.js?v=e606d0d689","src/ui/foods/set-a2.js?v=e606d0d689","src/ui/foods/set-b.js?v=e606d0d689","src/ui/foods/set-b2.js?v=e606d0d689","src/ui/foods.js?v=e606d0d689","src/ui/icons.js?v=e606d0d689","src/ui/input.js?v=e606d0d689","src/ui/juice.js?v=e606d0d689","src/ui/menu-art.js?v=e606d0d689","src/ui/music.js?v=e606d0d689","src/ui/price.js?v=e606d0d689","src/ui/render.js?v=e606d0d689","src/ui/scenes.js?v=e606d0d689","src/ui/story-art.js?v=e606d0d689","src/ui/wipe.js?v=e606d0d689"];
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
