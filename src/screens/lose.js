import { ICONS } from '../ui/icons.js?v=dc7d7340d7';
const REASONS = { deadlock: 'Стрічка переповнилась. Стежте за лічильником місць під нею.', outOfFood: 'Страви закінчилися', timeUp: 'Час вийшов' };
export function showLose(host, { reason, revive, mapLabel = 'Рівні', note = '' }) {
  host.innerHTML = `<div class="overlay"><div class="card lose"><h2>Не вийшло</h2><p>${REASONS[reason] || ''}</p>${note ? `<p><b>${note}</b></p>` : ''}
    ${revive ? `<button class="btn ${revive.coins >= revive.price ? 'gold' : 'poor'}" data-act="use-clear" ${revive.coins >= revive.price ? '' : 'disabled'}>Очистити стрічку · ${ICONS.coin}${revive.price}${revive.coins >= revive.price ? '' : ` (ще ${revive.price - revive.coins})`}</button>` : ''}
    <button class="btn ok" data-act="again">Ще раз</button>
    <div class="pair">${mapLabel === 'Меню' ? '' : `<button class="btn glass" data-act="map">${mapLabel}</button>`}<button class="btn glass" data-act="menu">Меню</button><button class="btn glass" data-act="shop">Ремонт</button></div></div></div>`;
}
