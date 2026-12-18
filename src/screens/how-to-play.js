import { ICONS } from '../ui/icons.js?v=608a5f4707';
import { foodSymbols, foodIcon } from '../ui/foods.js?v=608a5f4707';
import { avatarSvg } from '../ui/avatars.js?v=608a5f4707';
import { themeForLevel } from '../core/themes.js?v=608a5f4707';
export function showHowTo(ctx) {
  const id = themeForLevel(ctx.progress.currentLevel).id;
  const dish = i => `<span class="hd">${foodIcon(i, 'how-')}</span>`;
  const PICTURES = {
    'd-belt': `<span class="track"></span><span class="ride">${dish(0)}</span>`,
    'd-tap': `<span class="column">${dish(2)}${dish(1)}${dish(0)}</span><span class="finger"></span>`,
    'd-serve': `<span class="guest">${avatarSvg(5, 'customer')}</span><span class="say">${dish(0)}<b>×2</b></span>`,
    'd-full': `<span class="track full"></span><span class="row3">${dish(0)}${dish(1)}${dish(2)}</span><b class="cap">13/13</b>`,
    'd-stars': `<span class="three">★★★</span><b class="clock">1:30</b>`,
  };
  const step = (t, d, demo) => `<div class="how"><div class="demo ${demo}">${PICTURES[demo]}</div><div><b>${t}</b><p>${d}</p></div></div>`;
  ctx.root.innerHTML = `<div class="screen howto"><header><button class="icon-btn" data-go="menu" aria-label="Назад">${ICONS.back}</button><h2>Як грати</h2></header>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${foodSymbols(id, 'how-')}</defs></svg>
    <div class="scroll">
      ${step('Стрічка їде сама', 'Страви рухаються безперервно. Чекати доводиться, поки страва доїде до клієнта.', 'd-belt')}
      ${step('Торкніться стовпчика', 'Верхня страва виїжджає на початок стрічки й посуває ті, що там уже їдуть.', 'd-tap')}
      ${step('Клієнт бере своє', 'Клієнт бере страву, яка збігається з його замовленням у бульбашці, коли вона проїжджає повз.', 'd-serve')}
      ${step('Не переповніть стрічку', 'Якщо стрічка повна і ніхто нічого не хоче, рівень програно.', 'd-full')}
      ${step('Зірки за швидкість', 'Вгорі видно, скільки зірок ви отримаєте, якщо фінішуєте зараз, і скільки часу лишилось, доки згасне наступна. На паузі час стоїть. Швидко нагодований гість лишає чайові.', 'd-stars')}
    </div></div>`;
  ctx.root.querySelector('.screen').onclick = e => { const g = e.target.closest('[data-go]'); if (g) ctx.go(g.dataset.go); };
}
