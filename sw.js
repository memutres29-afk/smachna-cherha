// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-f7a060b566';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/core/boosters.js?v=f7a060b566","src/core/difficulty.js?v=f7a060b566","src/core/generator.js?v=f7a060b566","src/core/hint.js?v=f7a060b566","src/core/level.js?v=f7a060b566","src/core/meta.js?v=f7a060b566","src/core/referral.js?v=f7a060b566","src/core/rng.js?v=f7a060b566","src/core/shapes.js?v=f7a060b566","src/core/sim.js?v=f7a060b566","src/core/stars.js?v=f7a060b566","src/core/themes.js?v=f7a060b566","src/core/tunes.js?v=f7a060b566","src/core/tutorial.js?v=f7a060b566","src/core/validation.js?v=f7a060b566","src/core/weekly.js?v=f7a060b566","src/main.js?v=f7a060b566","src/platform/online.js?v=f7a060b566","src/platform/storage.js?v=f7a060b566","src/platform/telegram.js?v=f7a060b566","src/screens/album.js?v=f7a060b566","src/screens/boot.js?v=f7a060b566","src/screens/dialog.js?v=f7a060b566","src/screens/forge.js?v=f7a060b566","src/screens/game.js?v=f7a060b566","src/screens/how-to-play.js?v=f7a060b566","src/screens/invite.js?v=f7a060b566","src/screens/level-map.js?v=f7a060b566","src/screens/lose.js?v=f7a060b566","src/screens/menu.js?v=f7a060b566","src/screens/settings.js?v=f7a060b566","src/screens/shop.js?v=f7a060b566","src/screens/story.js?v=f7a060b566","src/screens/top.js?v=f7a060b566","src/screens/win.js?v=f7a060b566","src/styles/game.css?v=f7a060b566","src/styles/life.css?v=f7a060b566","src/styles/meta.css?v=f7a060b566","src/styles/responsive.css?v=f7a060b566","src/styles/tokens.css?v=f7a060b566","src/ui/animation.js?v=f7a060b566","src/ui/audio.js?v=f7a060b566","src/ui/avatars.js?v=f7a060b566","src/ui/belt-skins.js?v=f7a060b566","src/ui/coach.js?v=f7a060b566","src/ui/effects.js?v=f7a060b566","src/ui/foods/set-a.js?v=f7a060b566","src/ui/foods/set-a2.js?v=f7a060b566","src/ui/foods/set-b.js?v=f7a060b566","src/ui/foods/set-b2.js?v=f7a060b566","src/ui/foods.js?v=f7a060b566","src/ui/icons.js?v=f7a060b566","src/ui/input.js?v=f7a060b566","src/ui/juice.js?v=f7a060b566","src/ui/menu-art.js?v=f7a060b566","src/ui/music.js?v=f7a060b566","src/ui/price.js?v=f7a060b566","src/ui/render.js?v=f7a060b566","src/ui/scenes.js?v=f7a060b566","src/ui/story-art.js?v=f7a060b566","src/ui/wipe.js?v=f7a060b566"];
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
