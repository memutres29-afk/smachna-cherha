import { legalMoves, tap } from './sim.js';

function key(s) {
  return s.columns.map(c => c.join(',')).join('|') + '#' + s.ring.map(v => (v === null ? '_' : v)).join('') +
    '#' + s.active.map(a => (a ? a.item + ':' + a.remaining : '-')).join(',') + '#' + s.nextOrder + (s.level.movesLimit !== null ? '#' + s.moves : '');
}

function ordered(state) {
  const wanted = new Set(state.active.filter(Boolean).map(a => a.item));
  const moves = legalMoves(state);
  const top = c => state.columns[c][state.columns[c].length - 1];
  return moves.sort((a, b) => Number(wanted.has(top(b))) - Number(wanted.has(top(a))));
}

export function solve(state, nodeLimit = 20000) {
  if (state.status === 'won') return [];
  const seen = new Set();
  let nodes = 0;
  const path = [];
  function dfs(s) {
    if (s.status === 'won') return true;
    if (s.status === 'lost' || nodes++ >= nodeLimit) return false;
    const k = key(s);
    if (seen.has(k)) return false;
    seen.add(k);
    for (const m of ordered(s)) {
      path.push(m);
      if (dfs(tap(s, m))) return true;
      path.pop();
    }
    return false;
  }
  return dfs(state) ? path.slice() : null;
}
