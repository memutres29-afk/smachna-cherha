// Offline copy of one release. Every file URL carries the release version, so a cached file can never be stale:
// assets come from the cache first, the page itself from the network first (so updates show at once).
// Not registered inside Telegram (see main.js).
const NAME = 'sc-af251941f7';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","src/core/assist.js?v=af251941f7","src/core/boosters.js?v=af251941f7","src/core/difficulty.js?v=af251941f7","src/core/generator.js?v=af251941f7","src/core/hint.js?v=af251941f7","src/core/level.js?v=af251941f7","src/core/meta.js?v=af251941f7","src/core/mood.js?v=af251941f7","src/core/referral.js?v=af251941f7","src/core/rng.js?v=af251941f7","src/core/shapes.js?v=af251941f7","src/core/sim.js?v=af251941f7","src/core/stars.js?v=af251941f7","src/core/themes.js?v=af251941f7","src/core/tunes.js?v=af251941f7","src/core/tutorial.js?v=af251941f7","src/core/validation.js?v=af251941f7","src/core/weekly.js?v=af251941f7","src/fonts/README.txt?v=af251941f7","src/fonts/lobster-cyrillic.woff2?v=af251941f7","src/fonts/lobster-latin.woff2?v=af251941f7","src/fonts/nunito-cyrillic.woff2?v=af251941f7","src/fonts/nunito-latin.woff2?v=af251941f7","src/main.js?v=af251941f7","src/platform/online.js?v=af251941f7","src/platform/storage.js?v=af251941f7","src/platform/telegram.js?v=af251941f7","src/screens/album.js?v=af251941f7","src/screens/boot.js?v=af251941f7","src/screens/dialog.js?v=af251941f7","src/screens/forge.js?v=af251941f7","src/screens/game.js?v=af251941f7","src/screens/how-to-play.js?v=af251941f7","src/screens/invite.js?v=af251941f7","src/screens/level-map.js?v=af251941f7","src/screens/lose.js?v=af251941f7","src/screens/menu.js?v=af251941f7","src/screens/settings.js?v=af251941f7","src/screens/shop.js?v=af251941f7","src/screens/story.js?v=af251941f7","src/screens/top.js?v=af251941f7","src/screens/win.js?v=af251941f7","src/styles/fonts.css?v=af251941f7","src/styles/game.css?v=af251941f7","src/styles/life.css?v=af251941f7","src/styles/meta.css?v=af251941f7","src/styles/responsive.css?v=af251941f7","src/styles/tokens.css?v=af251941f7","src/ui/animation.js?v=af251941f7","src/ui/audio.js?v=af251941f7","src/ui/avatars.js?v=af251941f7","src/ui/belt-skins.js?v=af251941f7","src/ui/coach.js?v=af251941f7","src/ui/effects.js?v=af251941f7","src/ui/foods/set-a.js?v=af251941f7","src/ui/foods/set-a2.js?v=af251941f7","src/ui/foods/set-b.js?v=af251941f7","src/ui/foods/set-b2.js?v=af251941f7","src/ui/foods.js?v=af251941f7","src/ui/icons.js?v=af251941f7","src/ui/input.js?v=af251941f7","src/ui/juice.js?v=af251941f7","src/ui/kitchen.js?v=af251941f7","src/ui/menu-art.js?v=af251941f7","src/ui/music.js?v=af251941f7","src/ui/price.js?v=af251941f7","src/ui/render.js?v=af251941f7","src/ui/scenes.js?v=af251941f7","src/ui/story-art.js?v=af251941f7","src/ui/wipe.js?v=af251941f7"];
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
