import { ICONS } from '../ui/icons.js';
export function showSettings(ctx) {
  const p = ctx.progress;
  const row = (k, label) => `<label class="row"><span>${label}</span><input type="checkbox" data-k="${k}" ${p[k] ? 'checked' : ''}><i class="sw"></i></label>`;
  ctx.root.innerHTML = `<div class="screen settings"><header><button class="icon-btn" data-go="menu" aria-label="Назад">${ICONS.back}</button><h2>Налаштування</h2></header>
    <div class="scroll">${row('sound', 'Звук')}${row('music', 'Музика')}${row('haptics', 'Вібрація')}${row('reducedMotion', 'Менше анімацій')}
    <button class="btn danger" data-reset>Скинути прогрес</button></div></div>`;
  const scr = ctx.root.querySelector('.screen');
  let armed = 0;
  scr.onclick = e => {
    const g = e.target.closest('[data-go]');
    if (g) return ctx.go(g.dataset.go);
    const r = e.target.closest('[data-reset]');
    if (!r) return;
    if (!armed) { armed = 1; r.textContent = 'Точно? Торкніться ще раз'; setTimeout(() => { armed = 0; r.textContent = 'Скинути прогрес'; }, 3000); return; }
    ctx.reset();
    r.textContent = 'Прогрес скинуто';
    armed = 0;
  };
  scr.onchange = e => {
    const k = e.target.dataset.k;
    if (k) { ctx.update({ [k]: e.target.checked }); }
  };
}
