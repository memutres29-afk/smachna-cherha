import { ICONS } from '../ui/icons.js?v=8a7fbd05c6';
import { levelsWord } from '../core/meta.js?v=8a7fbd05c6';
const COIN = ICONS.coin;
export function showWin(host, { level, stars, coins = 0, replay = false, chest = 0, albumBonus = 0, teaser = null, title, weekly = null }) {
  host.innerHTML = `<div class="overlay"><div class="card win"><h2>${title || `Рівень ${level} пройдено!`}</h2>
    <div class="stars">${[1, 2, 3].map(i => `<span class="star${i <= stars ? ' on' : ''}" style="animation-delay:${0.25 + i * 0.28}s">★</span>`).join('')}</div>
    <div class="reward"><span class="r-line">${COIN} +${coins}</span>${replay ? '<small>Повторне проходження дає менше монет</small>' : ''}${chest ? `<span class="r-line">Скриня: ${COIN} +${chest}</span>` : ''}${albumBonus ? `<span class="r-line">Нова страва в альбомі: ${COIN} +${albumBonus}</span>` : ''}</div>
    ${teaser ? `<p class="teaser-line">Далі: ${teaser.theme.name} через ${teaser.left} ${levelsWord(teaser.left)}</p>` : ''}
    ${weekly ? `<p>${weekly.note}</p>` : ''}
    <button class="btn ok" data-act="next">${weekly && weekly.last ? 'До меню' : 'Далі'}</button>
    ${weekly ? '' : '<button class="btn glass" data-act="again">Ще раз</button>'}
    <button class="btn glass" data-act="map">${weekly ? 'Меню' : 'Рівні'}</button></div></div>`;
}
