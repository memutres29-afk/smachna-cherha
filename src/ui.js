import { customerPositions, isColumnLocked } from './sim.js';

const LOST = {
  overflow: ['Конвеєр переповнений!', 'Забагато непотрібної їжі на стрічці.'],
  noMoves: ['Закінчилися ходи!', 'Спробуйте пройти рівень економніше.'],
  empty: ['Їжа закінчилась!', 'Замовлення ще не виконані.'],
};

export function lostText(reason) {
  return LOST[reason] || ['Не вийшло', 'Спробуйте ще раз.'];
}

function polar(i, count, r) {
  const a = (-90 + (360 * i) / count) * (Math.PI / 180);
  return `left:${50 + r * Math.cos(a)}%;top:${50 + r * Math.sin(a)}%`;
}

export function render(root, state, theme, fx = {}) {
  const l = state.level;
  const foods = theme.foods;
  const pos = customerPositions(l.ringSize, l.customerCount);
  const pct = Math.round((state.served / l.orders.length) * 100);
  const hiddenMode = l.modifier === 'hidden';
  const slots = state.ring.map((it, i) =>
    `<div class="slot${it === null ? '' : ' full'}" style="${polar(i, l.ringSize, 34)}">${it === null ? '' : foods[it]}</div>`).join('');
  const custs = pos.map((p, k) => {
    const c = state.active[k];
    if (!c) return '';
    return `<div class="cust${fx.pulse && fx.pulse.includes(k) ? ' pulse' : ''}" style="${polar(p, l.ringSize, 47)}">
      <div class="face">${theme.customers[k % theme.customers.length]}</div>
      <div class="want">${foods[c.item]}<span>${c.remaining}</span></div></div>`;
  }).join('');
  const cols = state.columns.map((col, i) => {
    const locked = isColumnLocked(state, i);
    const items = col.map((it, j) => {
      const top = j === col.length - 1;
      const shown = hiddenMode && !top ? '❔' : foods[it];
      return `<div class="item${top ? '' : ' under'}">${shown}</div>`;
    }).reverse().join('');
    const need = l.unlockAfter - state.served;
    return `<div class="col${locked ? ' locked' : ''}${fx.hintCol === i ? ' hint' : ''}" data-col="${i}">${items}${locked ? `<div class="lock"><span><b>🔒</b>ще ${need}</span></div>` : ''}</div>`;
  }).join('');
  const moves = l.movesLimit !== null ? `<div class="moves">Ходи: ${Math.max(0, l.movesLimit - state.moves)}</div>` : '';
  root.style.background = `linear-gradient(${theme.bg[0]}, ${theme.bg[1]})`;
  root.style.setProperty('--belt', theme.belt);
  root.innerHTML = `
    <div class="top"><div class="lvl">Рівень ${l.number}</div><div class="theme">${theme.name}</div>
      <div class="bar"><i style="width:${pct}%"></i><span>${state.served}/${l.orders.length}</span></div>${moves}</div>
    <div class="stage"><div class="board"><div class="belt"></div><div class="chef">👨‍🍳</div>${slots}${custs}</div></div>
    <div class="cols" style="--n:${state.columns.length};--h:${l.columns.reduce((m, c) => Math.max(m, c.length), 1)}">${cols}</div>
    <div class="btns"><button class="btn alt" data-action="undo">↩ Назад</button><button class="btn" data-action="hint">💡 Підказка</button></div>`;
}

export function showOverlay(root, { title, text, buttons }) {
  const el = document.createElement('div');
  el.className = 'overlay';
  el.innerHTML = `<div class="card"><h2>${title}</h2><p>${text}</p><div class="btns">${
    buttons.map(b => `<button class="btn ${b.cls || ''}" data-action="${b.action}">${b.label}</button>`).join('')}</div></div>`;
  root.appendChild(el);
}

export function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1600);
}
