import { ICONS } from '../ui/icons.js?v=881484de7c';
const REASONS = { deadlock: 'Стрічка переповнилась. Стежте за лічильником місць під нею.', outOfFood: 'Страви закінчилися', timeUp: 'Час вийшов' };
export function showLose(host, { reason, revive, mapLabel = 'Рівні' }) {
  host.innerHTML = `<div class="overlay"><div class="card lose"><h2>Не вийшло</h2><p>${REASONS[reason] || ''}</p>
    ${revive ? `<button class="btn gold" data-act="use-clear" ${revive.coins >= revive.price ? '' : 'disabled'}>Очистити стрічку · ${ICONS.coin}${revive.price}</button>` : ''}
    <button class="btn ok" data-act="again">Ще раз</button>
    <button class="btn glass" data-act="map">${mapLabel}</button></div></div>`;
}
