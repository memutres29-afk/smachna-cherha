export function customerPositions(ringSize, customerCount) {
  return Array.from({ length: customerCount }, (_, k) => Math.floor((k * ringSize) / customerCount));
}

export function createState(level) {
  const active = [];
  for (let k = 0; k < level.customerCount; k++) {
    const o = level.orders[k];
    active.push(o ? { item: o.item, remaining: o.count } : null);
  }
  return {
    level,
    columns: level.columns.map(c => c.slice()),
    ring: new Array(level.ringSize).fill(null),
    active,
    nextOrder: Math.min(level.customerCount, level.orders.length),
    served: 0,
    moves: 0,
    status: 'playing',
    lostReason: null,
  };
}

export function isColumnLocked(state, col) {
  const l = state.level;
  return l.modifier === 'locked' && l.lockedColumns.includes(col) && state.served < l.unlockAfter;
}

export function legalMoves(state) {
  if (state.status !== 'playing') return [];
  const out = [];
  for (let i = 0; i < state.columns.length; i++) {
    if (state.columns[i].length > 0 && !isColumnLocked(state, i)) out.push(i);
  }
  return out;
}

export function tap(state, col) {
  if (state.status !== 'playing') return state;
  const column = state.columns[col];
  if (!column || column.length === 0 || isColumnLocked(state, col)) return state;
  const s = {
    ...state,
    columns: state.columns.map(c => c.slice()),
    ring: state.ring.slice(),
    active: state.active.map(a => (a ? { ...a } : null)),
  };
  const free = s.ring.indexOf(null);
  if (free === -1) {
    s.status = 'lost';
    s.lostReason = 'overflow';
    return s;
  }
  s.ring[free] = s.columns[col].pop();
  s.ring.unshift(s.ring.pop());
  const pos = customerPositions(s.level.ringSize, s.level.customerCount);
  for (let k = 0; k < pos.length; k++) {
    const c = s.active[k];
    if (c && s.ring[pos[k]] === c.item) {
      s.ring[pos[k]] = null;
      c.remaining--;
      if (c.remaining === 0) {
        s.served++;
        const next = s.level.orders[s.nextOrder];
        if (next) {
          s.active[k] = { item: next.item, remaining: next.count };
          s.nextOrder++;
        } else {
          s.active[k] = null;
        }
      }
    }
  }
  s.moves++;
  if (s.served === s.level.orders.length) s.status = 'won';
  else if (!s.ring.includes(null)) {
    s.status = 'lost';
    s.lostReason = 'overflow';
  } else if (s.level.movesLimit !== null && s.moves >= s.level.movesLimit) {
    s.status = 'lost';
    s.lostReason = 'noMoves';
  } else if (s.columns.every(c => c.length === 0)) {
    s.status = 'lost';
    s.lostReason = 'empty';
  }
  return s;
}
