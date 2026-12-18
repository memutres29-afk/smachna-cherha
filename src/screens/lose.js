const REASONS = { deadlock: 'Стрічка переповнилась. Стежте за лічильником місць під нею.', outOfFood: 'Страви закінчилися', timeUp: 'Час вийшов' };
export function showLose(host, { reason, canUndo }) {
  host.innerHTML = `<div class="overlay"><div class="card lose"><h2>Не вийшло</h2><p>${REASONS[reason] || ''}</p>
    <button class="btn ok" data-act="again">Ще раз</button>
    <button class="btn glass" data-act="map">Рівні</button></div></div>`;
}
