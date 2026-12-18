import { themeForLevel } from '../core/themes.js?v=85f687a556';
import { MAX_LEVEL } from '../core/level.js?v=85f687a556';
import { specialFor } from '../core/difficulty.js?v=85f687a556';
import { foodSymbols, foodIcon } from '../ui/foods.js?v=85f687a556';
import { ICONS } from '../ui/icons.js?v=85f687a556';

const PER_ROW = 4;

function node(p, n) {
  const locked = n > p.maxUnlocked, s = p.stars[n] || 0, cur = n === p.currentLevel;
  const stars = [1, 2, 3].map(k => `<i class="${s >= k ? 'on' : ''}">★</i>`).join('');
  return `<button class="lv${locked ? ' locked' : ''}${s ? ' done' : ''}${cur ? ' cur' : ''}" data-n="${n}" aria-label="Рівень ${n}${locked ? ', замкнений' : ''}">
    <span class="plate-n">${locked ? ICONS.lock : n}</span><span class="st">${s ? stars : ''}</span>
    ${n % 5 === 0 && !s ? `<span class="chest">${ICONS.gift}</span>` : ''}${cur ? '<span class="here">Ви тут</span>' : ''}${specialFor(n) !== 'none' ? '<span class="sp">×2</span>' : ''}</button>`;
}

// levels of one restaurant laid out as a snake path: rows alternate direction
function section(p, theme, levels) {
  const stars = levels.reduce((a, n) => a + (p.stars[n] || 0), 0);
  let rows = '';
  for (let i = 0; i < levels.length; i += PER_ROW) {
    const r = levels.slice(i, i + PER_ROW);
    rows += `<div class="path-row${(i / PER_ROW) % 2 ? ' back' : ''}${i + PER_ROW < levels.length ? ' more-below' : ''}" style="--gap:${(PER_ROW - r.length) * 25}%">${r.map(n => node(p, n)).join('')}</div>`;
  }
  return `<section class="district${levels[0] > p.maxUnlocked ? ' closed' : ''}">
    <div class="banner" style="--a:${theme.bg[0]};--b:${theme.bg[1]}"><div class="b-food">${[0, 1, 2, 3, 4].map(i => foodIcon(i, `lv-${theme.id}-`)).join('')}</div><div class="b-text"><h3>${theme.name}</h3><span>★ ${stars}/${levels.length * 3}</span></div></div>
    <div class="path">${rows}</div></section>`;
}

export function showLevelMap(ctx, { shown } = {}) {
  const p = ctx.progress;
  const count = Math.min(MAX_LEVEL, shown || Math.max(30, Math.ceil((p.maxUnlocked + 12) / 10) * 10));
  const groups = [];
  for (let n = 1; n <= count; n++) {
    const th = themeForLevel(n), g = groups[groups.length - 1];
    if (g && g.theme.id === th.id) g.levels.push(n); else groups.push({ theme: th, levels: [n] });
  }
  const total = Object.values(p.stars).reduce((a, b) => a + b, 0);
  ctx.root.innerHTML = `<div class="screen levels"><header><button class="icon-btn" data-go="menu" aria-label="Назад">${ICONS.back}</button><h2>Рівні</h2><div class="coin-badge">${ICONS.star}<b>${total}</b></div></header>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[...new Set(groups.map(g => g.theme.id))].map(id => foodSymbols(id, `lv-${id}-`)).join('')}</defs></svg>
    <div class="scroll">${groups.map(g => section(p, g.theme, g.levels)).join('')}<button class="btn glass more" data-more>Показати ще</button></div></div>`;
  const scroll = ctx.root.querySelector('.scroll');
  if (!shown) { const cur = scroll.querySelector('.lv.cur'); if (cur) scroll.scrollTop = cur.offsetTop + cur.closest('.district').offsetTop - scroll.clientHeight / 2; }
  ctx.root.querySelector('.screen').onclick = e => {
    const go = e.target.closest('[data-go]');
    if (go) return ctx.go(go.dataset.go);
    if (e.target.closest('[data-more]')) { const top = scroll.scrollTop; showLevelMap(ctx, { shown: count + 20 }); ctx.root.querySelector('.scroll').scrollTop = top; return; }
    const b = e.target.closest('.lv');
    if (!b) return;
    if (b.classList.contains('locked')) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
    ctx.go('game', { level: Number(b.dataset.n) });
  };
}
