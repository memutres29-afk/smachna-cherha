export function showWin(host, { level, stars }) {
  host.innerHTML = `<div class="overlay"><div class="card win"><h2>Рівень ${level} пройдено!</h2>
    <div class="stars">${[1, 2, 3].map(i => `<span class="star${i <= stars ? ' on' : ''}" style="animation-delay:${0.25 + i * 0.28}s">★</span>`).join('')}</div>
    <button class="btn ok" data-act="next">Далі</button>
    <button class="btn glass" data-act="again">Ще раз</button>
    <button class="btn glass" data-act="map">Рівні</button></div></div>`;
}
