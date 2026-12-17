import { place, advance, getCurrentNeed } from './sim.js';

const LOOKAHEAD_TICKS = 3;

function demand(state) {
  const need = new Map();
  for (const c of state.customers) {
    const n = getCurrentNeed(c);
    if (n) need.set(n.item, (need.get(n.item) || 0) + n.remaining);
  }
  return need;
}

// Never lose within the next few ticks if we follow the hint and then wait.
function safe(state, action, budget) {
  let s = action.type === 'place' ? place(state, action.col) : state;
  if (action.type === 'place' && s === state) return false;
  s = advance(s);
  for (let i = 0; i < LOOKAHEAD_TICKS - 1 && s.status === 'playing' && budget.left > 0; i++) { s = advance(s); budget.left--; }
  return s.status !== 'lost';
}

export function findHint(state, nodeLimit = 20000) {
  if (state.status !== 'playing') return null;
  const budget = { left: nodeLimit };
  const need = demand(state);
  const onBelt = new Map();
  for (const it of state.belt) if (it !== null) onBelt.set(it, (onBelt.get(it) || 0) + 1);
  const unmet = new Set([...need.entries()].filter(([it, d]) => d - (onBelt.get(it) || 0) > 0).map(([it]) => it));
  const deliverable = state.belt.some(it => it !== null && need.has(it));
  const free = state.belt.filter(x => x === null).length;
  const tops = state.stacks.map(s => (s.length ? s[s.length - 1] : undefined));
  const canPlace = col => place(state, col) !== state;
  const candidates = [];

  tops.forEach((top, col) => { if (top !== undefined && unmet.has(top) && canPlace(col)) candidates.push({ type: 'place', col }); });
  if (deliverable) candidates.push({ type: 'wait' });
  if (!deliverable && !candidates.length) {
    const dig = [];
    state.stacks.forEach((stack, col) => {
      for (let k = 1; k < Math.min(stack.length, 15); k++) {
        if (unmet.has(stack[stack.length - 1 - k])) { dig.push({ col, k }); break; }
      }
    });
    dig.sort((a, b) => a.k - b.k);
    for (const { col, k } of dig) if (k <= free - 1 && canPlace(col)) candidates.push({ type: 'place', col });
  }
  if (state.belt.some(x => x !== null)) candidates.push({ type: 'wait' });
  for (const c of candidates) if (budget.left > 0 && safe(state, c, budget)) return c;
  return null;
}
