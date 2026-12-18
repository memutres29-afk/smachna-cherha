// Raising an item a level is a small hands-on job: hit it with the hammer until the bar is full.
// Coins are taken only when the job is finished, so closing the card costs nothing.
import { ICONS } from '../ui/icons.js?v=9d3441822c';
import { upgradeById, upgradePerk, upgradePrice, levelOf, perkText, MAX_LV } from '../core/meta.js?v=9d3441822c';
import { propSvg } from '../ui/menu-art.js?v=9d3441822c';
import { beltPreview } from '../ui/belt-skins.js?v=9d3441822c';
import { createJuice } from '../ui/juice.js?v=9d3441822c';

export const HITS = 6;
export const pips = lv => `<span class="lvpips" role="img" aria-label="Рівень ${lv} з ${MAX_LV}">${Array.from({ length: MAX_LV }, (_, i) => `<i${i < lv ? ' class="on"' : ''}></i>`).join('')}</span>`;

export function openForge(ctx, id, done, button) {
  const u = upgradeById(id), lv = levelOf(ctx.progress.owned, id);
  if (!u || !lv || lv >= MAX_LV) return;
  const price = upgradePrice(id, lv + 1);
  if (ctx.progress.coins < price) { button.classList.remove('shake'); void button.offsetWidth; button.classList.add('shake'); return; }
  const art = u.kind === 'belt' ? beltPreview(id) : propSvg(id, { owned: id === 'sign' ? ctx.progress.owned : [], thumb: true });
  const host = document.createElement('div');
  host.className = 'overlay dialog forge';
  host.innerHTML = `<div class="card"><h2>${u.name}</h2>${pips(lv)}
    <button class="anvil" aria-label="Вдарити молотком">${art}<span class="ham">${ICONS.hammer}</span></button>
    <span class="fill"><i></i></span>
    <p class="say">Стукайте по речі, щоб прокачати<br><b>${perkText(id, lv + 1)}</b><br>Коштує ${ICONS.coin} ${price}, спишеться в кінці</p>
    <button class="btn glass" data-close>Не зараз</button></div>`;
  let hits = 0;
  const anvil = host.querySelector('.anvil');
  anvil.onclick = () => {
    if (hits >= HITS) return;
    hits++;
    anvil.classList.remove('hit'); void anvil.offsetWidth; anvil.classList.add('hit');
    host.querySelector('.fill i').style.width = `${(hits / HITS) * 100}%`;
    for (let i = 0; i < 6; i++) {
      const s = document.createElement('span');
      s.className = 'spark';
      s.style.setProperty('--sx', `${Math.round((Math.random() - 0.5) * 180)}px`);
      s.style.setProperty('--sy', `${Math.round((Math.random() - 0.7) * 110)}px`);
      anvil.appendChild(s);
      setTimeout(() => s.remove(), 520);
    }
    if (navigator.vibrate) navigator.vibrate(hits === HITS ? 60 : 15);
    if (hits < HITS) return;
    const r = upgradePerk(ctx.progress, id);
    if (!r.ok) return host.remove();
    ctx.setProgress(r.progress);
    ctx.act({ type: 'upgrade', item: id });
    host.querySelector('.card').innerHTML = `<h2>Рівень ${r.level}!</h2>${pips(r.level)}<p><b>${perkText(id, r.level)}</b></p><button class="btn ok" data-close>Чудово</button>`;
    createJuice(document.body).celebrate(innerWidth / 2, innerHeight / 3, 'Прокачано!');
  };
  host.onclick = e => { if (e.target.closest('[data-close]')) { host.remove(); done(); } };
  ctx.root.appendChild(host);
}
