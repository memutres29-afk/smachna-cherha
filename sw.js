// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-cea688b2fd';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/core/boosters.js?v=cea688b2fd","src/core/difficulty.js?v=cea688b2fd","src/core/generator.js?v=cea688b2fd","src/core/hint.js?v=cea688b2fd","src/core/level.js?v=cea688b2fd","src/core/meta.js?v=cea688b2fd","src/core/referral.js?v=cea688b2fd","src/core/rng.js?v=cea688b2fd","src/core/shapes.js?v=cea688b2fd","src/core/sim.js?v=cea688b2fd","src/core/stars.js?v=cea688b2fd","src/core/themes.js?v=cea688b2fd","src/core/tunes.js?v=cea688b2fd","src/core/tutorial.js?v=cea688b2fd","src/core/validation.js?v=cea688b2fd","src/core/weekly.js?v=cea688b2fd","src/main.js?v=cea688b2fd","src/platform/online.js?v=cea688b2fd","src/platform/storage.js?v=cea688b2fd","src/platform/telegram.js?v=cea688b2fd","src/screens/album.js?v=cea688b2fd","src/screens/boot.js?v=cea688b2fd","src/screens/dialog.js?v=cea688b2fd","src/screens/forge.js?v=cea688b2fd","src/screens/game.js?v=cea688b2fd","src/screens/how-to-play.js?v=cea688b2fd","src/screens/invite.js?v=cea688b2fd","src/screens/level-map.js?v=cea688b2fd","src/screens/lose.js?v=cea688b2fd","src/screens/menu.js?v=cea688b2fd","src/screens/settings.js?v=cea688b2fd","src/screens/shop.js?v=cea688b2fd","src/screens/story.js?v=cea688b2fd","src/screens/top.js?v=cea688b2fd","src/screens/win.js?v=cea688b2fd","src/styles/game.css?v=cea688b2fd","src/styles/life.css?v=cea688b2fd","src/styles/meta.css?v=cea688b2fd","src/styles/responsive.css?v=cea688b2fd","src/styles/tokens.css?v=cea688b2fd","src/ui/animation.js?v=cea688b2fd","src/ui/audio.js?v=cea688b2fd","src/ui/avatars.js?v=cea688b2fd","src/ui/belt-skins.js?v=cea688b2fd","src/ui/coach.js?v=cea688b2fd","src/ui/effects.js?v=cea688b2fd","src/ui/foods/set-a.js?v=cea688b2fd","src/ui/foods/set-a2.js?v=cea688b2fd","src/ui/foods/set-b.js?v=cea688b2fd","src/ui/foods/set-b2.js?v=cea688b2fd","src/ui/foods.js?v=cea688b2fd","src/ui/icons.js?v=cea688b2fd","src/ui/input.js?v=cea688b2fd","src/ui/juice.js?v=cea688b2fd","src/ui/menu-art.js?v=cea688b2fd","src/ui/music.js?v=cea688b2fd","src/ui/price.js?v=cea688b2fd","src/ui/render.js?v=cea688b2fd","src/ui/scenes.js?v=cea688b2fd","src/ui/story-art.js?v=cea688b2fd","src/ui/wipe.js?v=cea688b2fd"];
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
