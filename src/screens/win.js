import { ICONS } from '../ui/icons.js?v=a3e101af84';
import { levelsWord } from '../core/meta.js?v=a3e101af84';
const COIN = ICONS.coin;
export function showWin(host, { level, stars, coins = 0, replay = false, chest = 0, tips = 0, teaser = null, title, weekly = null }) {
  host.innerHTML = `<div class="overlay"><div class="card win"><h2>${title || `Рівень ${level} пройдено!`}</h2>
    <div class="stars">${[1, 2, 3].map(i => `<span class="star${i <= stars ? ' on' : ''}" style="animation-delay:${0.25 + i * 0.28}s">★</span>`).join('')}</div>
    <div class="reward"><span class="r-line">${COIN} +${coins + chest + tips}</span>${tips ? `<small>з них чайові: ${tips}</small>` : ''}${replay ? '<small>Повторне проходження дає менше монет</small>' : ''}</div>
    ${teaser ? `<p class="teaser-line">Далі: ${teaser.theme.name} через ${teaser.left} ${levelsWord(teaser.left)}</p>` : ''}
    ${weekly ? `<p>${weekly.note}</p>` : ''}
    <button class="btn ok" data-act="next">${weekly && weekly.last ? 'До меню' : 'Далі'}</button>
    ${weekly ? '' : '<div class="pair"><button class="btn glass" data-act="again">Ще раз</button><button class="btn glass" data-act="map">Рівні</button></div>'}
    <div class="pair">${weekly && weekly.last ? '' : '<button class="btn glass" data-act="menu">Меню</button>'}<button class="btn glass" data-act="shop">Ремонт</button></div></div></div>`;
}
