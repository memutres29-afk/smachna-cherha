// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-c5f49f7848';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/core/assist.js?v=c5f49f7848","src/core/boosters.js?v=c5f49f7848","src/core/difficulty.js?v=c5f49f7848","src/core/generator.js?v=c5f49f7848","src/core/hint.js?v=c5f49f7848","src/core/level.js?v=c5f49f7848","src/core/meta.js?v=c5f49f7848","src/core/mood.js?v=c5f49f7848","src/core/referral.js?v=c5f49f7848","src/core/rng.js?v=c5f49f7848","src/core/shapes.js?v=c5f49f7848","src/core/sim.js?v=c5f49f7848","src/core/stars.js?v=c5f49f7848","src/core/themes.js?v=c5f49f7848","src/core/tunes.js?v=c5f49f7848","src/core/tutorial.js?v=c5f49f7848","src/core/validation.js?v=c5f49f7848","src/core/weekly.js?v=c5f49f7848","src/fonts/README.txt?v=c5f49f7848","src/fonts/lobster-cyrillic.woff2?v=c5f49f7848","src/fonts/lobster-latin.woff2?v=c5f49f7848","src/fonts/nunito-cyrillic.woff2?v=c5f49f7848","src/fonts/nunito-latin.woff2?v=c5f49f7848","src/main.js?v=c5f49f7848","src/platform/online.js?v=c5f49f7848","src/platform/storage.js?v=c5f49f7848","src/platform/telegram.js?v=c5f49f7848","src/screens/album.js?v=c5f49f7848","src/screens/boot.js?v=c5f49f7848","src/screens/dialog.js?v=c5f49f7848","src/screens/forge.js?v=c5f49f7848","src/screens/game.js?v=c5f49f7848","src/screens/how-to-play.js?v=c5f49f7848","src/screens/invite.js?v=c5f49f7848","src/screens/level-map.js?v=c5f49f7848","src/screens/lose.js?v=c5f49f7848","src/screens/menu.js?v=c5f49f7848","src/screens/settings.js?v=c5f49f7848","src/screens/shop.js?v=c5f49f7848","src/screens/story.js?v=c5f49f7848","src/screens/top.js?v=c5f49f7848","src/screens/win.js?v=c5f49f7848","src/styles/fonts.css?v=c5f49f7848","src/styles/game.css?v=c5f49f7848","src/styles/life.css?v=c5f49f7848","src/styles/meta.css?v=c5f49f7848","src/styles/responsive.css?v=c5f49f7848","src/styles/tokens.css?v=c5f49f7848","src/ui/animation.js?v=c5f49f7848","src/ui/audio.js?v=c5f49f7848","src/ui/avatars.js?v=c5f49f7848","src/ui/belt-skins.js?v=c5f49f7848","src/ui/coach.js?v=c5f49f7848","src/ui/effects.js?v=c5f49f7848","src/ui/foods/set-a.js?v=c5f49f7848","src/ui/foods/set-a2.js?v=c5f49f7848","src/ui/foods/set-b.js?v=c5f49f7848","src/ui/foods/set-b2.js?v=c5f49f7848","src/ui/foods.js?v=c5f49f7848","src/ui/icons.js?v=c5f49f7848","src/ui/input.js?v=c5f49f7848","src/ui/juice.js?v=c5f49f7848","src/ui/kitchen.js?v=c5f49f7848","src/ui/menu-art.js?v=c5f49f7848","src/ui/music.js?v=c5f49f7848","src/ui/price.js?v=c5f49f7848","src/ui/render.js?v=c5f49f7848","src/ui/scenes.js?v=c5f49f7848","src/ui/story-art.js?v=c5f49f7848","src/ui/wipe.js?v=c5f49f7848"];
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
