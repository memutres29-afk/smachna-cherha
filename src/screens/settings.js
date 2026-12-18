import { ICONS } from '../ui/icons.js?v=c5f49f7848';
import { avatarSvg } from '../ui/avatars.js?v=c5f49f7848';
import { playStory } from './story.js?v=c5f49f7848';
import { introBeats } from '../core/meta.js?v=c5f49f7848';
export function showSettings(ctx) {
  const p = ctx.progress;
  const row = (k, label) => `<label class="row"><span>${label}</span><input type="checkbox" data-k="${k}" ${p[k] ? 'checked' : ''}><i class="sw"></i></label>`;
  ctx.root.innerHTML = `<div class="screen settings"><header><button class="icon-btn" data-go="menu" aria-label="Назад">${ICONS.back}</button><h2>Налаштування</h2></header>
    <div class="scroll"><div class="set-chef">${avatarSvg(7, 'chef', { gold: p.owned.includes('chef') })}</div>${row('sound', 'Звук')}${row('music', 'Музика')}${row('haptics', 'Вібрація')}${row('reducedMotion', 'Менше анімацій')}
    <button class="btn glass" data-intro>Переглянути вступ</button>
    <a class="policy" href="privacy.html" target="_blank" rel="noopener">Політика приватності</a>
    <button class="btn danger" data-reset>Скинути прогрес</button></div></div>`;
  const scr = ctx.root.querySelector('.screen');
  let armed = 0;
  scr.onclick = e => {
    const g = e.target.closest('[data-go]');
    if (g) return ctx.go(g.dataset.go);
    if (e.target.closest('[data-intro]')) return playStory(ctx, introBeats(), () => showSettings(ctx));
    const r = e.target.closest('[data-reset]');
    if (!r) return;
    if (!armed) { armed = 1; r.textContent = 'Точно? Торкніться ще раз'; setTimeout(() => { armed = 0; r.textContent = 'Скинути прогрес'; }, 3000); return; }
    ctx.reset();
    ctx.act({ type: 'reset' });
    r.textContent = 'Прогрес скинуто';
    armed = 0;
  };
  scr.onchange = e => {
    const k = e.target.dataset.k;
    if (k) { ctx.update({ [k]: e.target.checked }); }
  };
}
