// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-dc990b14a9';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/core/assist.js?v=dc990b14a9","src/core/boosters.js?v=dc990b14a9","src/core/difficulty.js?v=dc990b14a9","src/core/generator.js?v=dc990b14a9","src/core/hint.js?v=dc990b14a9","src/core/level.js?v=dc990b14a9","src/core/meta.js?v=dc990b14a9","src/core/mood.js?v=dc990b14a9","src/core/referral.js?v=dc990b14a9","src/core/rng.js?v=dc990b14a9","src/core/shapes.js?v=dc990b14a9","src/core/sim.js?v=dc990b14a9","src/core/stars.js?v=dc990b14a9","src/core/themes.js?v=dc990b14a9","src/core/tips.js?v=dc990b14a9","src/core/tunes.js?v=dc990b14a9","src/core/tutorial.js?v=dc990b14a9","src/core/validation.js?v=dc990b14a9","src/core/weekly.js?v=dc990b14a9","src/fonts/README.txt?v=dc990b14a9","src/fonts/lobster-cyrillic.woff2?v=dc990b14a9","src/fonts/lobster-latin.woff2?v=dc990b14a9","src/fonts/nunito-cyrillic.woff2?v=dc990b14a9","src/fonts/nunito-latin.woff2?v=dc990b14a9","src/main.js?v=dc990b14a9","src/platform/online.js?v=dc990b14a9","src/platform/storage.js?v=dc990b14a9","src/platform/telegram.js?v=dc990b14a9","src/screens/album.js?v=dc990b14a9","src/screens/boot.js?v=dc990b14a9","src/screens/dialog.js?v=dc990b14a9","src/screens/forge.js?v=dc990b14a9","src/screens/game.js?v=dc990b14a9","src/screens/how-to-play.js?v=dc990b14a9","src/screens/invite.js?v=dc990b14a9","src/screens/level-map.js?v=dc990b14a9","src/screens/lose.js?v=dc990b14a9","src/screens/menu.js?v=dc990b14a9","src/screens/settings.js?v=dc990b14a9","src/screens/shop.js?v=dc990b14a9","src/screens/story.js?v=dc990b14a9","src/screens/top.js?v=dc990b14a9","src/screens/win.js?v=dc990b14a9","src/styles/fonts.css?v=dc990b14a9","src/styles/game.css?v=dc990b14a9","src/styles/life.css?v=dc990b14a9","src/styles/meta.css?v=dc990b14a9","src/styles/responsive.css?v=dc990b14a9","src/styles/tokens.css?v=dc990b14a9","src/ui/animation.js?v=dc990b14a9","src/ui/audio.js?v=dc990b14a9","src/ui/avatars.js?v=dc990b14a9","src/ui/belt-skins.js?v=dc990b14a9","src/ui/coach.js?v=dc990b14a9","src/ui/effects.js?v=dc990b14a9","src/ui/foods/set-a.js?v=dc990b14a9","src/ui/foods/set-a2.js?v=dc990b14a9","src/ui/foods/set-b.js?v=dc990b14a9","src/ui/foods/set-b2.js?v=dc990b14a9","src/ui/foods.js?v=dc990b14a9","src/ui/icons.js?v=dc990b14a9","src/ui/input.js?v=dc990b14a9","src/ui/juice.js?v=dc990b14a9","src/ui/kitchen.js?v=dc990b14a9","src/ui/menu-art.js?v=dc990b14a9","src/ui/music.js?v=dc990b14a9","src/ui/price.js?v=dc990b14a9","src/ui/render.js?v=dc990b14a9","src/ui/scenes.js?v=dc990b14a9","src/ui/story-art.js?v=dc990b14a9","src/ui/wipe.js?v=dc990b14a9"];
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
