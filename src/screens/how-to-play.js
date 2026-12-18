import { ICONS } from '../ui/icons.js';
export function showHowTo(ctx) {
  const step = (t, d, demo) => `<div class="how"><div class="demo ${demo}"><i></i><i></i><i></i></div><div><b>${t}</b><p>${d}</p></div></div>`;
  ctx.root.innerHTML = `<div class="screen howto"><header><button class="icon-btn" data-go="menu" aria-label="Назад">${ICONS.back}</button><h2>Як грати</h2></header>
    <div class="scroll">
      ${step('Стрічка їде сама', 'Страви рухаються безперервно. Чекати доводиться, поки страва доїде до клієнта.', 'd-belt')}
      ${step('Торкніться стовпчика', 'Верхня страва виїжджає на початок стрічки й посуває ті, що там уже їдуть.', 'd-tap')}
      ${step('Клієнт бере своє', 'Клієнт бере страву, яка збігається з його замовленням у бульбашці, коли вона проїжджає повз.', 'd-serve')}
      ${step('Не переповніть стрічку', 'Якщо стрічка повна і ніхто нічого не хоче, рівень програно.', 'd-full')}
      ${step('Зірки за швидкість', 'Вгорі видно, скільки зірок ви отримаєте, якщо фінішуєте зараз, і скільки часу лишилось, доки згасне наступна. На паузі час стоїть.', 'd-serve')}
    </div></div>`;
  ctx.root.querySelector('.screen').onclick = e => { const g = e.target.closest('[data-go]'); if (g) ctx.go(g.dataset.go); };
}
