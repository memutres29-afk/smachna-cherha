// Paid helpers. Pure: each takes a state and returns a new one, or the same object when it cannot help.
import { mulberry32 } from './rng.js?v=608a5f4707';
import { getNeeds, isColumnLocked } from './sim.js?v=608a5f4707';

export const PRICES = { undo: 30, shuffle: 60, clear: 100 };
export const mulberryShuffle = seed => mulberry32(seed >>> 0);

// Takes every dish off the belt and slides it under the stacks, shortest first.
export function clearBelt(state) {
  const loose = state.belt.filter(x => x !== null);
  if (!loose.length) return state;
  const stacks = state.stacks.map(s => s.slice());
  for (const dish of loose) stacks.reduce((a, b) => (b.length < a.length ? b : a)).unshift(dish);
  const revive = state.status === 'lost' && state.lostReason === 'deadlock';
  return { ...state, stacks, belt: state.belt.map(() => null), ...(revive ? { status: 'playing', lostReason: null } : {}) };
}

// Mixes the remaining dishes between the stacks, then lifts what the guests are waiting for to the tops.
export function shuffleStacks(state, random) {
  const pool = state.stacks.flat();
  if (pool.length < 2) return state;
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  let at = 0;
  const stacks = state.stacks.map(s => pool.slice(at, (at += s.length)));
  const open = stacks.map((s, i) => i).filter(i => stacks[i].length && !isColumnLocked(state, i));
  const wanted = [...new Set([...state.customers.map(c => getNeeds(c)[0]?.item), ...state.customers.map(c => getNeeds(c)[1]?.item)])].filter(x => x !== undefined);
  const pinned = new Set(); // tops already holding a wanted dish
  for (const item of wanted) {
    const col = open.find(i => !pinned.has(i));
    if (col === undefined) break;
    const top = stacks[col].length - 1;
    let from = null;
    for (let c = 0; c < stacks.length && !from; c++) {
      const k = stacks[c].findLastIndex((x, j) => x === item && !(pinned.has(c) && j === stacks[c].length - 1));
      if (k >= 0) from = [c, k];
    }
    if (!from) continue;
    const [c, k] = from;
    [stacks[col][top], stacks[c][k]] = [stacks[c][k], stacks[col][top]];
    pinned.add(col);
  }
  return { ...state, stacks };
}
