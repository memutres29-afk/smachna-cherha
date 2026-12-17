import { themeForLevel } from '../core/themes.js';
import { MAX_LEVEL } from '../core/level.js';

export function showLevelMap(ctx, { shown } = {}) {
  const p = ctx.progress;
  const count = Math.min(MAX_LEVEL, shown || Math.max(30, Math.ceil((p.maxUnlocked + 12) / 10) * 10));
  let html = '', last = null;
  for (let n = 1; n <= count; n++) {
    const th = themeForLevel(n);
    if (th.id !== last) { if (last) html += '</div>'; html += `<h3>${th.name}</h3><div class="grid">`; last = th.id; }
    const locked = n > p.maxUnlocked, s = p.stars[n] || 0;
    html += `<button class="lv${locked ? ' locked' : ''}${n === p.currentLevel ? ' cur' : ''}" data-n="${n}">${locked ? '🔒' : n}<small>${'★'.repeat(s)}${'☆'.repeat(s ? 3 - s : 0)}</small></button>`;
  }
  html += '</div>';
  ctx.root.innerHTML = `<div class="screen levels"><header><button class="icon-btn" data-go="menu" aria-label="Назад">←</button><h2>Рівні</h2></header>
    <div class="scroll">${html}<button class="btn glass more" data-more>Показати ще</button></div></div>`;
  ctx.root.querySelector('.screen').onclick = e => {
    const go = e.target.closest('[data-go]');
    if (go) return ctx.go(go.dataset.go);
    if (e.target.closest('[data-more]')) { const sc = ctx.root.querySelector('.scroll').scrollTop; showLevelMap(ctx, { shown: count + 20 }); ctx.root.querySelector('.scroll').scrollTop = sc; return; }
    const b = e.target.closest('.lv');
    if (!b) return;
    if (b.classList.contains('locked')) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
    ctx.go('game', { level: Number(b.dataset.n) });
  };
}
