import { logoSvg } from '../ui/foods.js';

export function showMenu(ctx) {
  const lvl = ctx.progress.currentLevel;
  ctx.root.innerHTML = `<div class="screen menu">
    <div class="menu-hero">${logoSvg()}<h1>Смачна черга</h1><p>Годуй клієнтів, поки конвеєр їде</p></div>
    <div class="menu-btns">
      <button class="btn ok big" data-go="game">▶ Грати · рівень ${lvl}</button>
      <button class="btn glass" data-go="levels">Рівні</button>
      <button class="btn glass" data-go="howto">Як грати</button>
      <button class="btn glass" data-go="settings">Налаштування</button>
    </div></div>`;
  ctx.root.querySelector('.menu-btns').onclick = e => {
    const b = e.target.closest('[data-go]');
    if (b) ctx.go(b.dataset.go, b.dataset.go === 'game' ? { level: lvl } : undefined);
  };
}
