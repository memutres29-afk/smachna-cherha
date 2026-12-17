export function showHowTo(ctx) {
  const step = (t, d, demo) => `<div class="how"><div class="demo ${demo}"><i></i><i></i><i></i></div><div><b>${t}</b><p>${d}</p></div></div>`;
  ctx.root.innerHTML = `<div class="screen howto"><header><button class="icon-btn" data-go="menu" aria-label="Назад">←</button><h2>Як грати</h2></header>
    <div class="scroll">
      ${step('Конвеєр їде сам', 'Страви рухаються безперервно. Чекати доводиться, поки страва доїде до клієнта.', 'd-belt')}
      ${step('Торкнись стопки', 'Верхня страва стопки стає на найближче вільне місце біля входу.', 'd-tap')}
      ${step('Клієнт бере своє', 'Клієнт бере страву, яка збігається з його замовленням у бульбашці, коли вона проїжджає повз.', 'd-serve')}
      ${step('Не переповни стрічку', 'Якщо стрічка повна і ніхто нічого не хоче, рівень програно. «Назад» скасує хід.', 'd-full')}
    </div></div>`;
  ctx.root.querySelector('.screen').onclick = e => { const g = e.target.closest('[data-go]'); if (g) ctx.go(g.dataset.go); };
}
