import { ICONS } from '../ui/icons.js?v=69a6b55436';
import { DECOR, SKINS, buySkin, equipSkin, levelOf, perkText, upgradePrice, MAX_LV, STAR_SHOP, STAR_PERKS, starsLeft, kitchenStage, KITCHEN_NAMES } from '../core/meta.js?v=69a6b55436';
import { openForge, pips } from './forge.js?v=69a6b55436';
import { priceTag, refuse } from '../ui/price.js?v=69a6b55436';
import { createJuice } from '../ui/juice.js?v=69a6b55436';
import { propSvg } from '../ui/menu-art.js?v=69a6b55436';
import { avatarSvg } from '../ui/avatars.js?v=69a6b55436';
import { beltPreview } from '../ui/belt-skins.js?v=69a6b55436';
import { showDialog } from './dialog.js?v=69a6b55436';
import { playStory } from './story.js?v=69a6b55436';
import { upgradeBeats } from '../core/meta.js?v=69a6b55436';

// the level dots and the "raise it" button under a bought item
const growth = (p, id) => {
  const lv = levelOf(p.owned, id);
  if (!lv) return '';
  if (lv >= MAX_LV) return `<div class="grow max">${pips(lv)}<span>Найвищий рівень</span></div>`;
  const price = upgradePrice(id, lv + 1);
  return `<div class="grow">${pips(lv)}${priceTag(price, p.coins, `data-up="${id}"`, 'Прокачати ')}</div>`;
};

export function showShop(ctx) {
  const p = ctx.progress;
  const done = DECOR.filter(u => p.owned.includes(u.id)).length;
  const perk = done * 5;
  const look = KITCHEN_NAMES[kitchenStage(p.owned)];
  const decorRows = DECOR.map(u => {
    const has = p.owned.includes(u.id);
    return `<div class="up${has ? ' own' : ''}"><span class="thumb">${propSvg(u.id, { owned: u.id === 'sign' ? ['sign'] : [], thumb: true })}</span><div class="up-t"><b>${u.name}</b><em class="perk">${has ? 'Діє: ' : 'Бонус: '}${perkText(u.id, levelOf(p.owned, u.id) || 1)}</em></div>
      ${has ? growth(p, u.id) : priceTag(u.price, p.coins, `data-buy="${u.id}"`)}</div>`;
  }).join('');
  const skinRows = [{ id: 'default', name: 'Стрічка за темою', price: 0 }, ...SKINS.filter(u => (!u.stars && u.id !== 'threads') || p.owned.includes(u.id))].map(u => {
    const has = p.owned.includes(u.id), on = p.skin === u.id;
    return `<div class="up${on ? ' own on' : ''}"><div class="up-t"><b>${u.name}</b>${beltPreview(u.id)}${u.id !== 'default' ? `<em class="perk">${on ? 'Діє: ' : 'Бонус: '}${perkText(u.id, levelOf(p.owned, u.id) || 1)}</em>` : ''}</div>
      ${has ? `<button class="btn ${on ? 'glass' : 'ok'} price" data-equip="${u.id}">${on ? 'Обрано' : 'Обрати'}</button>` : u.exclusive ? `<span class="tick lockd">${u.exclusive}</span>` : priceTag(u.price, p.coins, `data-buy="${u.id}"`)}${has && u.id !== 'default' ? growth(p, u.id) : ''}</div>`;
  }).join('');
  const left = starsLeft(p);
  const starRows = STAR_SHOP.map(u => {
    const has = p.owned.includes(u.id);
    const art = u.kind === 'belt' ? beltPreview(u.id) : `<span class="thumb">${u.id === 'crown' ? avatarSvg(7, 'chef', { crown: true }) : propSvg(u.id)}</span>`;
    const tag = has ? '<span class="tick">Ваше</span>'
      : `<button class="tag${left < u.stars ? ' poor' : ''}" data-buy="${u.id}"${left < u.stars ? ` data-short="${u.stars - left}" data-unit="★"` : ''}><span>★ ${u.stars}</span>${left < u.stars ? `<small>ще ${u.stars - left}</small>` : ''}</button>`;
    return `<div class="up star${has ? ' own' : ''}${p.skin === u.id ? ' on' : ''}">${u.kind === 'belt' ? '' : art}<div class="up-t"><b>${u.name}</b>${u.kind === 'belt' ? art : ''}<em class="perk">${has ? 'Діє: ' : 'Бонус: '}${u.kind === 'belt' ? perkText(u.id, 1) : STAR_PERKS[u.id]}</em></div>${tag}</div>`;
  }).join('');
  ctx.root.innerHTML = `<div class="screen shop"><header><button class="icon-btn" data-go="menu" aria-label="Назад">${ICONS.back}</button><h2>Ремонт їдальні</h2><div class="coin-badge">${ICONS.coin}<b>${p.coins}</b></div></header>
    <div class="scroll">
      <div class="goal"><b>Відновлено ${done} з ${DECOR.length}</b><div class="bar"><i style="width:${(done / DECOR.length) * 100}%"></i></div>
        <small>Вигляд закладу: ${look}. Кожне друге оновлення робить його гарнішим.</small>
        <small>${perk ? `Бонус до монет за перемоги: +${perk}%` : 'Кожне оновлення додає +5% монет за перемогу'}</small></div>
      <h3>Зоряна крамниця · у вас ★ ${left}</h3><p class="hint-s">Лише за зірки. З таблиці лідерів вони не зникають.</p>${starRows}<h3>Заклад</h3>${decorRows}<h3>Стрічка</h3><p class="hint-s">Бонус діє, поки стрічка обрана.</p>${skinRows}
    </div></div>`;
  ctx.root.querySelector('.screen').onclick = e => {
    const g = e.target.closest('[data-go]');
    if (g) return ctx.go(g.dataset.go);
    const eq = e.target.closest('[data-equip]');
    if (eq) { ctx.setProgress(equipSkin(ctx.progress, eq.dataset.equip)); ctx.act({ type: 'equip', item: eq.dataset.equip }); return showShop(ctx); }
    const short = e.target.closest('[data-short]');
    if (short) return refuse(short, short.dataset.short, short.dataset.unit);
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
    ctx.act({ type: 'buy', item: id });
    const up = DECOR.find(u => u.id === id);
    if (up) playStory(ctx, upgradeBeats(id, DECOR.filter(d => ctx.progress.owned.includes(d.id)).length, ctx.progress.owned.includes('sign')), () => showShop(ctx));
    else {
      const rect = b.getBoundingClientRect(), fx = createJuice(document.body);
      showShop(ctx);
      fx.celebrate(rect.left + rect.width / 2, rect.top + rect.height / 2, 'Нова стрічка!');
    }
  };
}
