const REASONS = { deadlock: 'Конвеєр переповнений', outOfFood: 'Страви закінчилися', timeUp: 'Час вийшов' };
export function showLose(host, { reason, canUndo }) {
  host.innerHTML = `<div class="overlay"><div class="card"><h2>Не вийшло</h2><p>${REASONS[reason] || ''}</p>
    ${canUndo ? '<button class="btn gold" data-act="undo">↩ Скасувати хід</button>' : ''}
    <button class="btn ok" data-act="again">Ще раз</button>
    <button class="btn glass" data-act="map">Рівні</button></div></div>`;
}
