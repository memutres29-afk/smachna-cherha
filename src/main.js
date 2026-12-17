import { generateLevel } from './generator.js';
import { createState, tap } from './sim.js';
import { solve } from './solver.js';
import { themeForLevel } from './themes.js';
import { createStorage } from './storage.js';
import { getTelegram, pickBackend } from './telegram.js';
import { MAX_LEVEL } from './level.js';
import { render, showOverlay, toast, lostText } from './ui.js';

const root = document.getElementById('app');
const tg = getTelegram();
if (tg) { try { tg.ready(); tg.expand(); } catch { /* ignore */ } }
const storage = createStorage(pickBackend());

let levelNumber = 1;
let level = null;
let theme = null;
let state = null;
let history = [];
let busy = false;

function view(fx) {
  render(root, state, theme, fx);
  if (state.status === 'won') {
    showOverlay(root, { title: 'Рівень пройдено! 🎉', text: `Рівень ${levelNumber} виконано за ${state.moves} ходів.`,
      buttons: [{ label: 'Далі ▶', action: 'next', cls: 'ok' }] });
  } else if (state.status === 'lost') {
    const [title, text] = lostText(state.lostReason);
    showOverlay(root, { title, text, buttons: [{ label: '↩ Скасувати хід', action: 'undo', cls: 'alt' }, { label: 'Ще раз', action: 'retry' }] });
  }
}

function startLevel(n) {
  levelNumber = n;
  level = generateLevel(n);
  theme = themeForLevel(n);
  state = createState(level);
  history = [];
  view();
}

function pulsed(prev, next) {
  const out = [];
  prev.active.forEach((a, k) => {
    const b = next.active[k];
    if (a && (!b || b.item !== a.item || b.remaining < a.remaining)) out.push(k);
  });
  return out;
}

function onTap(col) {
  if (state.status !== 'playing') return;
  const next = tap(state, col);
  if (next === state) return;
  history.push(state);
  const fx = { pulse: pulsed(state, next) };
  state = next;
  view(fx);
  if (state.status === 'won') storage.save({ currentLevel: levelNumber + 1 });
}

function undo() {
  if (!history.length || state.status === 'won') return;
  state = history.pop();
  view();
}

function hint() {
  if (state.status !== 'playing') return;
  const moves = solve(state);
  if (!moves || !moves.length) { toast('Підказок немає'); return; }
  view({ hintCol: moves[0] });
}

root.addEventListener('click', e => {
  if (busy) return;
  const actionEl = e.target.closest('[data-action]');
  if (actionEl) {
    const a = actionEl.dataset.action;
    if (a === 'undo') undo();
    else if (a === 'hint') hint();
    else if (a === 'retry') startLevel(levelNumber);
    else if (a === 'next') startLevel(levelNumber + 1);
    return;
  }
  const colEl = e.target.closest('[data-col]');
  if (colEl) onTap(Number(colEl.dataset.col));
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

(async () => {
  const q = Number(new URLSearchParams(location.search).get('level'));
  const progress = await storage.load();
  startLevel(Number.isInteger(q) && q >= 1 && q <= MAX_LEVEL ? q : progress.currentLevel);
})();
