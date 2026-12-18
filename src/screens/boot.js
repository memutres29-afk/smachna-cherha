import { logoSvg } from '../ui/foods.js?v=8a7fbd05c6';

export function showBoot(ctx) {
  ctx.root.innerHTML = `<div class="screen boot">${logoSvg()}<h1>Смачна черга</h1><div class="loader"><i></i></div></div>`;
  const tg = ctx.tg;
  if (tg) {
    try { tg.ready(); tg.expand(); } catch { /* ignore */ }
    try { tg.setHeaderColor && tg.setHeaderColor('#c98f55'); } catch { /* ignore */ }
    try { tg.disableVerticalSwipes && tg.disableVerticalSwipes(); } catch { /* ignore */ }
  }
}
