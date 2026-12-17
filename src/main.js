import { generateLevel } from './core/generator.js';
import { themeForLevel } from './core/themes.js';
import { clampLevel, MAX_LEVEL } from './core/level.js';
import { createGame } from './screens/game.js';
import { getTelegram } from './platform/telegram.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const noanim = params.get('noanim') === '1';
const speed = Number(params.get('speed')) > 0 ? Number(params.get('speed')) : 1;
if (noanim) document.body.classList.add('noanim');

const tg = getTelegram();
if (tg) { try { tg.ready(); tg.expand(); } catch { /* ignore */ } }

let game = null;

function start(n) {
  if (game) game.destroy();
  const level = generateLevel(n);
  const theme = themeForLevel(n);
  window.__level = level; // for QA tools
  game = createGame(root, level, theme, {
    noanim, speed,
    onEnd(state) {
      const won = state.status === 'won';
      const reasons = { deadlock: 'Конвеєр переповнений', outOfFood: 'Страви закінчилися', timeUp: 'Час вийшов' };
      game.scene.overlayRoot.innerHTML = `<div class="overlay"><div class="card">
        <h2>${won ? 'Рівень пройдено! 🎉' : 'Не вийшло'}</h2>
        <p>${won ? `Нагодовано ${state.served} страв` : reasons[state.lostReason] || ''}</p>
        ${won ? '<button class="btn ok" data-act="next">Далі</button>' : '<button class="btn gold" data-act="undo">↩ Скасувати хід</button>'}
        <button class="btn glass" data-act="again">Ще раз</button></div></div>`;
    },
    onAction(a) {
      if (a === 'next') start(clampLevel(level.number + 1));
      else if (a === 'again') start(level.number);
    },
  });
  window.__game = game;
}

const q = Number(params.get('level'));
start(Number.isInteger(q) && q >= 1 && q <= MAX_LEVEL ? q : 1);

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
