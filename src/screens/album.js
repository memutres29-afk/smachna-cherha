// Grandma's recipe book: one page per restaurant, three chef stars to earn and claim by hand.
import { ICONS } from '../ui/icons.js?v=1cf60012ab';
import { foodSymbols, foodIcon } from '../ui/foods.js?v=1cf60012ab';
import { THEMES, firstLevelOfTheme, CHEF_STARS, servedIn, chefStars, starReady, claimStar } from '../core/meta.js?v=1cf60012ab';
import { createJuice } from '../ui/juice.js?v=1cf60012ab';
import { floatText } from '../ui/price.js?v=1cf60012ab';

const stars = n => `<span class="chefs" aria-label="Зірок шефа: ${n} з ${CHEF_STARS.length}">${CHEF_STARS.map((_, i) => `<i${i < n ? ' class="on"' : ''}>★</i>`).join('')}</span>`;

function page(p, t) {
  const first = firstLevelOfTheme(t.id), open = first <= p.maxUnlocked;
  if (!open) return `<section class="recipe closed"><h3>Невідомий ресторан</h3><p class="need">${ICONS.lock} Відкриється на рівні ${first}</p></section>`;
  const have = p.mastery[t.id] || 0, served = servedIn(p, t.id), next = CHEF_STARS[have];
  const ready = starReady(p, t.id);
  const dishes = Array.from({ length: 12 }, (_, i) => `<span class="${p.served[`${t.id}:${i}`] ? '' : 'unk'}">${foodIcon(i, `${t.id}-`)}</span>`).join('');
  const goal = !next ? '<p class="need done">Рецепти освоєно повністю</p>'
    : `<div class="rbar"><i style="width:${Math.min(100, (served / next.at) * 100)}%"></i><b>${Math.min(served, next.at)}/${next.at} страв</b></div>
      ${ready ? `<button class="btn gold claim" data-claim="${t.id}">Забрати зірку ${ICONS.coin}+${next.coins}</button>` : `<p class="need">Ще ${next.at - served} страв до зірки: ${ICONS.coin}+${next.coins}</p>`}`;
  return `<section class="recipe${ready ? ' ready' : ''}${have === CHEF_STARS.length ? ' master' : ''}"><div class="rhead" style="--a:${t.bg[0]};--b:${t.bg[1]}"><h3>${t.name}</h3>${stars(have)}</div><div class="rdishes">${dishes}</div>${goal}</section>`;
}

export function showAlbum(ctx) {
  const p = ctx.progress;
  // pages with something to claim come first, then the order the restaurants are visited in
  const themes = [...THEMES].sort((a, b) => Number(starReady(p, b.id)) - Number(starReady(p, a.id)) || firstLevelOfTheme(a.id) - firstLevelOfTheme(b.id));
  ctx.root.innerHTML = `<div class="screen album"><svg width="0" height="0" style="position:absolute"><defs>${themes.map(t => foodSymbols(t.id, `${t.id}-`)).join('')}</defs></svg>
    <header><button class="icon-btn" data-go="menu" aria-label="Назад">${ICONS.back}</button><h2>Книга рецептів</h2><div class="coin-badge">${ICONS.coin}<b>${p.coins}</b></div></header>
    <p class="hint">Готуйте страви ресторану й заробляйте зірки шефа. Кожна зірка назавжди дає +1% монет за перемогу. Зараз: +${chefStars(p)}%.</p>
    <div class="scroll">${themes.map(t => page(p, t)).join('')}</div></div>`;
  ctx.root.querySelector('.screen').onclick = e => {
    const g = e.target.closest('[data-go]'); if (g) return ctx.go(g.dataset.go);
    const c = e.target.closest('[data-claim]');
    if (!c) return;
    const r = claimStar(ctx.progress, c.dataset.claim);
    if (!r.ok) return;
    const rect = c.getBoundingClientRect(), top = ctx.root.querySelector('.scroll').scrollTop;
    floatText(c, `+${r.reward} 🪙 і +1% назавжди`);
    ctx.setProgress(r.progress);
    ctx.act({ type: 'claim', theme: c.dataset.claim });
    createJuice(document.body).celebrate(rect.left + rect.width / 2, rect.top, 'Зірка шефа!');
    showAlbum(ctx);
    ctx.root.querySelector('.scroll').scrollTop = top;
  };
}
