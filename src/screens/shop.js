import { ICONS } from '../ui/icons.js?v=2da70d835a';
import { DECOR, SKINS, buySkin, equipSkin, levelOf, perkText, upgradePrice, MAX_LV } from '../core/meta.js?v=2da70d835a';
import { openForge, pips } from './forge.js?v=2da70d835a';
import { createJuice } from '../ui/juice.js?v=2da70d835a';
import { propSvg } from '../ui/menu-art.js?v=2da70d835a';
import { beltPreview } from '../ui/belt-skins.js?v=2da70d835a';
import { showDialog } from './dialog.js?v=2da70d835a';
import { playStory } from './story.js?v=2da70d835a';
import { upgradeBeats } from '../core/meta.js?v=2da70d835a';

// the level dots and the "raise it" button under a bought item
const growth = (p, id) => {
  const lv = levelOf(p.owned, id);
  if (!lv) return '';
  if (lv >= MAX_LV) return `<div class="grow max">${pips(lv)}<span>Найвищий рівень</span></div>`;
  const price = upgradePrice(id, lv + 1);
  return `<div class="grow">${pips(lv)}<button class="btn ${p.coins >= price ? 'gold' : 'glass'} price" data-up="${id}">Прокачати ${ICONS.coin}${price}</button></div>`;
};

export function showShop(ctx) {
  const p = ctx.progress;
  const done = DECOR.filter(u => p.owned.includes(u.id)).length;
  const perk = done * 5;
  const decorRows = DECOR.map(u => {
    const has = p.owned.includes(u.id);
    return `<div class="up${has ? ' own' : ''}"><span class="thumb">${propSvg(u.id, { owned: u.id === 'sign' ? ['sign'] : [], thumb: true })}</span><div class="up-t"><b>${u.name}</b><em class="perk">${has ? 'Діє: ' : 'Бонус: '}${perkText(u.id, levelOf(p.owned, u.id) || 1)}</em></div>
      ${has ? growth(p, u.id) : `<button class="btn ${p.coins >= u.price ? 'ok' : 'glass'} price" data-buy="${u.id}">${ICONS.coin}${u.price}</button>`}</div>`;
  }).join('');
  const skinRows = [{ id: 'default', name: 'Стрічка за темою', price: 0 }, ...SKINS].map(u => {
    const has = p.owned.includes(u.id), on = p.skin === u.id;
    return `<div class="up${on ? ' own' : ''}"><div class="up-t"><b>${u.name}</b>${beltPreview(u.id)}${u.id !== 'default' ? `<em class="perk">${on ? 'Діє: ' : 'Бонус: '}${perkText(u.id, levelOf(p.owned, u.id) || 1)}</em>` : ''}</div>
      ${has ? `<button class="btn ${on ? 'glass' : 'ok'} price" data-equip="${u.id}">${on ? 'Обрано' : 'Обрати'}</button>` : u.exclusive ? `<span class="tick lockd">${u.exclusive}</span>` : `<button class="btn ${p.coins >= u.price ? 'ok' : 'glass'} price" data-buy="${u.id}">${ICONS.coin}${u.price}</button>`}${has && u.id !== 'default' ? growth(p, u.id) : ''}</div>`;
  }).join('');
  ctx.root.innerHTML = `<div class="screen shop"><header><button class="icon-btn" data-go="menu" aria-label="Назад">${ICONS.back}</button><h2>Ремонт їдальні</h2><div class="coin-badge">${ICONS.coin}<b>${p.coins}</b></div></header>
    <div class="scroll">
      <div class="goal"><b>Відновлено ${done} з ${DECOR.length}</b><div class="bar"><i style="width:${(done / DECOR.length) * 100}%"></i></div>
        <small>${perk ? `Бонус до монет за перемоги: +${perk}%` : 'Кожне оновлення додає +5% монет за перемогу'}</small></div>
      <h3>Заклад</h3>${decorRows}<h3>Стрічка</h3><p class="hint-s">Бонус діє, поки стрічка обрана.</p>${skinRows}
    </div></div>`;
  ctx.root.querySelector('.screen').onclick = e => {
    const g = e.target.closest('[data-go]');
    if (g) return ctx.go(g.dataset.go);
    const eq = e.target.closest('[data-equip]');
    if (eq) { ctx.setProgress(equipSkin(ctx.progress, eq.dataset.equip)); return showShop(ctx); }
    const up2 = e.target.closest('[data-up]');
    if (up2) {
      const scroll = ctx.root.querySelector('.scroll').scrollTop;
      return openForge(ctx, up2.dataset.up, () => { showShop(ctx); ctx.root.querySelector('.scroll').scrollTop = scroll; }, up2);
    }
    const b = e.target.closest('[data-buy]');
    if (!b) return;
    const id = b.dataset.buy, r = buySkin(ctx.progress, id);
    if (!r.ok) {
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      return;
    }
    ctx.setProgress(r.progress);
    const up = DECOR.find(u => u.id === id);
    if (up) playStory(ctx, upgradeBeats(id, DECOR.filter(d => ctx.progress.owned.includes(d.id)).length, ctx.progress.owned.includes('sign')), () => showShop(ctx));
    else {
      const rect = b.getBoundingClientRect(), fx = createJuice(document.body);
      showShop(ctx);
      fx.celebrate(rect.left + rect.width / 2, rect.top + rect.height / 2, 'Нова стрічка!');
    }
  };
}
