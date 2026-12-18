// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-608a5f4707';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/core/assist.js?v=608a5f4707","src/core/boosters.js?v=608a5f4707","src/core/difficulty.js?v=608a5f4707","src/core/generator.js?v=608a5f4707","src/core/hint.js?v=608a5f4707","src/core/level.js?v=608a5f4707","src/core/meta.js?v=608a5f4707","src/core/mood.js?v=608a5f4707","src/core/referral.js?v=608a5f4707","src/core/rng.js?v=608a5f4707","src/core/shapes.js?v=608a5f4707","src/core/sim.js?v=608a5f4707","src/core/stars.js?v=608a5f4707","src/core/themes.js?v=608a5f4707","src/core/tips.js?v=608a5f4707","src/core/tunes.js?v=608a5f4707","src/core/tutorial.js?v=608a5f4707","src/core/validation.js?v=608a5f4707","src/core/weekly.js?v=608a5f4707","src/fonts/README.txt?v=608a5f4707","src/fonts/nunito-cyrillic.woff2?v=608a5f4707","src/fonts/nunito-latin.woff2?v=608a5f4707","src/main.js?v=608a5f4707","src/platform/online.js?v=608a5f4707","src/platform/storage.js?v=608a5f4707","src/platform/telegram.js?v=608a5f4707","src/screens/album.js?v=608a5f4707","src/screens/boot.js?v=608a5f4707","src/screens/dialog.js?v=608a5f4707","src/screens/forge.js?v=608a5f4707","src/screens/game.js?v=608a5f4707","src/screens/how-to-play.js?v=608a5f4707","src/screens/invite.js?v=608a5f4707","src/screens/level-map.js?v=608a5f4707","src/screens/lose.js?v=608a5f4707","src/screens/menu.js?v=608a5f4707","src/screens/settings.js?v=608a5f4707","src/screens/shop.js?v=608a5f4707","src/screens/story.js?v=608a5f4707","src/screens/top.js?v=608a5f4707","src/screens/win.js?v=608a5f4707","src/styles/fonts.css?v=608a5f4707","src/styles/game.css?v=608a5f4707","src/styles/life.css?v=608a5f4707","src/styles/meta.css?v=608a5f4707","src/styles/responsive.css?v=608a5f4707","src/styles/tokens.css?v=608a5f4707","src/ui/animation.js?v=608a5f4707","src/ui/audio.js?v=608a5f4707","src/ui/avatars.js?v=608a5f4707","src/ui/belt-skins.js?v=608a5f4707","src/ui/coach.js?v=608a5f4707","src/ui/effects.js?v=608a5f4707","src/ui/foods/set-a.js?v=608a5f4707","src/ui/foods/set-a2.js?v=608a5f4707","src/ui/foods/set-b.js?v=608a5f4707","src/ui/foods/set-b2.js?v=608a5f4707","src/ui/foods.js?v=608a5f4707","src/ui/icons.js?v=608a5f4707","src/ui/input.js?v=608a5f4707","src/ui/juice.js?v=608a5f4707","src/ui/kitchen.js?v=608a5f4707","src/ui/menu-art.js?v=608a5f4707","src/ui/music.js?v=608a5f4707","src/ui/price.js?v=608a5f4707","src/ui/render.js?v=608a5f4707","src/ui/scenes.js?v=608a5f4707","src/ui/story-art.js?v=608a5f4707","src/ui/wipe.js?v=608a5f4707"];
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
