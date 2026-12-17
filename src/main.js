import { generateLevel } from './core/generator.js';
import { themeForLevel } from './core/themes.js';
import { clampLevel, MAX_LEVEL } from './core/level.js';
import { starsFor, recordWin } from './core/stars.js';
import { createStorage, DEFAULT_PROGRESS } from './platform/storage.js';
import { getTelegram, pickBackend } from './platform/telegram.js';
import { createGame } from './screens/game.js';
import { showBoot } from './screens/boot.js';
import { showMenu } from './screens/menu.js';
import { showLevelMap } from './screens/level-map.js';
import { showHowTo } from './screens/how-to-play.js';
import { showSettings } from './screens/settings.js';
import { showWin } from './screens/win.js';
import { showLose } from './screens/lose.js';
import { createAudio, haptic } from './ui/audio.js';
import { createEffects } from './ui/effects.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const noanim = params.get('noanim') === '1';
const speed = Number(params.get('speed')) > 0 ? Number(params.get('speed')) : 1;
if (noanim) document.body.classList.add('noanim');

const storage = createStorage(pickBackend());
const audio = createAudio(() => ctx.progress.sound);
let fx = null;
const hap = kind => haptic(kind, ctx.progress.haptics);
function effects() {
  const off = noanim || ctx.progress.reducedMotion;
  if (!fx) {
    const c = document.createElement('canvas');
    c.className = 'fx';
    document.body.appendChild(c);
    fx = createEffects(c, { noanim: off, onIdle: dropEffects });
  }
  return fx;
}
function dropEffects() { if (fx) { fx.destroy(); fx = null; } }
document.addEventListener('pointerdown', () => audio.init(), { passive: true });
document.addEventListener('click', e => { if (e.target.closest('.btn, .icon-btn, .lv')) audio.click(); });
let game = null;

const ctx = {
  root, tg: getTelegram(), progress: DEFAULT_PROGRESS(),
  go: (name, p) => showScreen(name, p),
  update(patch) {
    ctx.progress = { ...ctx.progress, ...patch };
    storage.saveSoon(ctx.progress);
    document.body.classList.toggle('noanim', noanim || ctx.progress.reducedMotion);
  },
  reset() { ctx.progress = DEFAULT_PROGRESS(); storage.saveSoon(ctx.progress); },
};

function leaveGame() { dropEffects(); if (game) { game.destroy(); game = null; } }

function showScreen(name, p = {}) {
  leaveGame();
  window.scrollTo(0, 0);
  if (name === 'boot') showBoot(ctx);
  else if (name === 'menu') showMenu(ctx);
  else if (name === 'levels') showLevelMap(ctx);
  else if (name === 'howto') showHowTo(ctx);
  else if (name === 'settings') showSettings(ctx);
  else if (name === 'game') startGame(p.level || ctx.progress.currentLevel);
}

let gen = 0;
function startGame(n) {
  leaveGame();
  const mine = ++gen;
  const level = generateLevel(clampLevel(n));
  const theme = themeForLevel(level.number);
  window.__level = level; // for QA tools
  game = createGame(root, level, theme, {
    noanim: noanim || ctx.progress.reducedMotion, speed,
    onEnd(state, stats) {
      if (mine !== gen) return;
      const host = game.scene.overlayRoot;
      if (state.status === 'won') {
        const stars = starsFor({ ticks: state.tick, par: level.solution ? level.solution.length : 0 });
        ctx.progress = recordWin(ctx.progress, level.number, stars);
        storage.save(ctx.progress);
        showWin(host, { level: level.number, stars });
      } else {
        showLose(host, { reason: state.lostReason, canUndo: game.canUndo });
      }
    },
    onEvent(name, data) {
      if (mine !== gen) return;
      if (name === 'place') { audio.place(); hap('light'); }
      else if (name === 'refused') { audio.error(); hap('error'); }
      else if (name === 'serve') {
        audio.serve(data.count); hap('medium');
        if (!noanim && !ctx.progress.reducedMotion) for (const k of data.pulses) {
          const r = game.scene.customerEl(k).getBoundingClientRect();
          effects().burst(r.left + r.width / 2, r.top + r.height / 3);
        }
        if (data.pulses.some(k => !data.state.customers[k].orders[data.state.customers[k].orderIndex])) audio.orderDone();
      }
      else if (name === 'won') { audio.win(); hap('success'); if (!noanim && !ctx.progress.reducedMotion) effects().confetti(); }
      else if (name === 'lost') { audio.lose(); hap('error'); }
    },
    onAction(a) {
      if (mine !== gen) return;
      if (a === 'next') startGame(Math.min(MAX_LEVEL, level.number + 1));
      else if (a === 'again') startGame(level.number);
      else if (a === 'map') showScreen('levels');
    },
  });
  window.__game = game;
}

async function init() {
  showScreen('boot');
  const [p] = await Promise.all([storage.load(), new Promise(r => setTimeout(r, 450))]);
  ctx.progress = p;
  document.body.classList.toggle('noanim', noanim || p.reducedMotion);
  const q = Number(params.get('level'));
  if (Number.isInteger(q) && q >= 1 && q <= MAX_LEVEL) showScreen('game', { level: q });
  else showScreen('menu');
}

document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') storage.flush(); });
init();

// No service worker: remove any worker and cache left by earlier versions.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
}
if (globalThis.caches) caches.keys().then(ks => ks.forEach(k => caches.delete(k))).catch(() => {});
