// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-978679149b';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/core/boosters.js?v=978679149b","src/core/difficulty.js?v=978679149b","src/core/generator.js?v=978679149b","src/core/hint.js?v=978679149b","src/core/level.js?v=978679149b","src/core/meta.js?v=978679149b","src/core/referral.js?v=978679149b","src/core/rng.js?v=978679149b","src/core/shapes.js?v=978679149b","src/core/sim.js?v=978679149b","src/core/stars.js?v=978679149b","src/core/themes.js?v=978679149b","src/core/tunes.js?v=978679149b","src/core/tutorial.js?v=978679149b","src/core/validation.js?v=978679149b","src/core/weekly.js?v=978679149b","src/main.js?v=978679149b","src/platform/online.js?v=978679149b","src/platform/storage.js?v=978679149b","src/platform/telegram.js?v=978679149b","src/screens/album.js?v=978679149b","src/screens/boot.js?v=978679149b","src/screens/dialog.js?v=978679149b","src/screens/forge.js?v=978679149b","src/screens/game.js?v=978679149b","src/screens/how-to-play.js?v=978679149b","src/screens/invite.js?v=978679149b","src/screens/level-map.js?v=978679149b","src/screens/lose.js?v=978679149b","src/screens/menu.js?v=978679149b","src/screens/settings.js?v=978679149b","src/screens/shop.js?v=978679149b","src/screens/story.js?v=978679149b","src/screens/top.js?v=978679149b","src/screens/win.js?v=978679149b","src/styles/game.css?v=978679149b","src/styles/life.css?v=978679149b","src/styles/meta.css?v=978679149b","src/styles/responsive.css?v=978679149b","src/styles/tokens.css?v=978679149b","src/ui/animation.js?v=978679149b","src/ui/audio.js?v=978679149b","src/ui/avatars.js?v=978679149b","src/ui/belt-skins.js?v=978679149b","src/ui/coach.js?v=978679149b","src/ui/effects.js?v=978679149b","src/ui/foods/set-a.js?v=978679149b","src/ui/foods/set-a2.js?v=978679149b","src/ui/foods/set-b.js?v=978679149b","src/ui/foods/set-b2.js?v=978679149b","src/ui/foods.js?v=978679149b","src/ui/icons.js?v=978679149b","src/ui/input.js?v=978679149b","src/ui/juice.js?v=978679149b","src/ui/menu-art.js?v=978679149b","src/ui/music.js?v=978679149b","src/ui/price.js?v=978679149b","src/ui/render.js?v=978679149b","src/ui/scenes.js?v=978679149b","src/ui/story-art.js?v=978679149b","src/ui/wipe.js?v=978679149b"];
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
