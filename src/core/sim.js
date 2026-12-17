export const STACK_WINDOW = 15;

export function createInitialState(level) {
  return {
    level,
    status: 'playing',
    lostReason: null,
    tick: 0,
    moves: 0,
    served: 0,
    belt: new Array(level.slotCount).fill(null),
    stacks: level.stacks.map(s => s.slice()),
    customers: level.customers.map(c => ({
      pickupSlot: c.pickupSlot,
      orders: c.orders,
      orderIndex: 0,
      remaining: c.orders.length ? c.orders[0].quantity : 0,
    })),
    remainingMs: level.timeLimitMs ?? null,
    placementUsedThisTick: false,
  };
}

export function getCurrentNeed(customer) {
  if (customer.orderIndex >= customer.orders.length) return null;
  return { item: customer.orders[customer.orderIndex].item, remaining: customer.remaining };
}

export function isColumnLocked(state, col) {
  const l = state.level;
  return l.lockedColumns.includes(col) && state.served < l.unlockAfter;
}

export function visibleWindow(stack, size = STACK_WINDOW) {
  return stack.slice(-size);
}

export function hiddenCount(stack, size = STACK_WINDOW) {
  return Math.max(0, stack.length - size);
}

export function isLevelWon(state) {
  return state.served === state.level.totalDishes;
}

export function isOutOfFood(state) {
  return !isLevelWon(state) && state.stacks.every(s => s.length === 0) && state.belt.every(x => x === null);
}

export function isDeadlocked(state) {
  if (state.belt.some(x => x === null)) return false;
  const wanted = new Set();
  for (const c of state.customers) {
    const need = getCurrentNeed(c);
    if (need) wanted.add(need.item);
  }
  return !state.belt.some(item => wanted.has(item));
}

// Serves the dish on `belt[slot]` to the customer picking up there, if it matches. Mutates the working copies.
function serveAt(belt, customers, slot) {
  const c = customers.find(x => x.pickupSlot === slot);
  const item = belt[slot];
  if (!c || item === null) return 0;
  const need = getCurrentNeed(c);
  if (!need || need.item !== item) return 0;
  belt[slot] = null;
  c.remaining -= 1;
  if (c.remaining === 0) {
    c.orderIndex += 1;
    c.remaining = c.orderIndex < c.orders.length ? c.orders[c.orderIndex].quantity : 0;
  }
  return 1;
}

export function place(state, col) {
  if (state.status !== 'playing') return state;
  const stack = state.stacks[col];
  if (!stack || stack.length === 0 || isColumnLocked(state, col)) return state;
  if (state.placementUsedThisTick) return state;
  const n = state.belt.length;
  const { entranceSlot, maxEntryDistance } = state.level;
  let slot = -1;
  for (let d = 0; d <= maxEntryDistance && d < n; d++) {
    const s = (entranceSlot + d) % n;
    if (state.belt[s] === null) { slot = s; break; }
  }
  if (slot === -1) return state;
  const belt = state.belt.slice();
  belt[slot] = stack[stack.length - 1];
  const stacks = state.stacks.slice();
  stacks[col] = stack.slice(0, -1);
  const customers = state.customers.map(c => ({ ...c }));
  const served = state.served + serveAt(belt, customers, slot);
  const next = { ...state, belt, stacks, customers, served, moves: state.moves + 1, placementUsedThisTick: true };
  if (served === state.level.totalDishes) next.status = 'won';
  return next;
}

export function advance(state) {
  if (state.status !== 'playing') return state;
  const n = state.belt.length;
  const belt = new Array(n);
  belt[0] = state.belt[n - 1];
  for (let i = 1; i < n; i++) belt[i] = state.belt[i - 1];
  const customers = state.customers.map(c => ({ ...c }));
  let served = state.served;
  for (const c of customers) served += serveAt(belt, customers, c.pickupSlot);
  const next = {
    ...state, belt, customers, served, tick: state.tick + 1, placementUsedThisTick: false,
    remainingMs: state.remainingMs === null ? null : state.remainingMs - state.level.tickMs,
  };
  if (served === state.level.totalDishes) next.status = 'won';
  else if (next.remainingMs !== null && next.remainingMs <= 0) { next.status = 'lost'; next.lostReason = 'timeUp'; }
  else if (isOutOfFood(next)) { next.status = 'lost'; next.lostReason = 'outOfFood'; }
  else if (isDeadlocked(next)) { next.status = 'lost'; next.lostReason = 'deadlock'; }
  return next;
}

export function setPaused(state, paused) {
  if (paused && state.status === 'playing') return { ...state, status: 'paused' };
  if (!paused && state.status === 'paused') return { ...state, status: 'playing' };
  return state;
}

export function serializeState(state) {
  return JSON.stringify(state);
}

export function restoreState(json) {
  return JSON.parse(json);
}
