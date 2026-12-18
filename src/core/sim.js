import { mulberry32 } from './rng.js';
import { MIN_PICKUP_GAP } from './shapes.js';

export const STACK_WINDOW = 15;

export const activeCountOf = level => (Number.isInteger(level.activeCount) ? level.activeCount : level.customers.length);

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
    queueIndex: activeCountOf(level),
    customers: level.customers.slice(0, activeCountOf(level)).map((c, k) => ({
      id: k,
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

// A finished customer leaves; the next one from the queue arrives at a random (seeded) free pickup slot.
function pickArrivalSlot(level, customers, leaving, arrival) {
  const n = level.slotCount;
  const rand = mulberry32((level.seed ^ Math.imul(arrival + 1, 2654435761)) >>> 0);
  const others = customers.filter(x => x !== leaving).map(x => x.pickupSlot);
  const ok = [];
  for (let sl = 0; sl < n; sl++) {
    if (sl === level.entranceSlot || sl === leaving.pickupSlot) continue;
    if (others.every(q => { const d = Math.abs(sl - q); return Math.min(d, n - d) >= MIN_PICKUP_GAP; })) ok.push(sl);
  }
  return ok.length ? ok[Math.floor(rand() * ok.length)] : leaving.pickupSlot;
}

// Serves the dish on `belt[slot]` to the customer picking up there, if it matches. Mutates the working copies.
function serveAt(belt, customers, slot, ctx) {
  const c = customers.find(x => x.pickupSlot === slot);
  const item = belt[slot];
  if (!c || item === null) return 0;
  const need = getCurrentNeed(c);
  if (!need || need.item !== item) return 0;
  belt[slot] = null;
  c.remaining -= 1;
  let served = 1;
  if (c.remaining === 0) {
    c.orderIndex += 1;
    c.remaining = c.orderIndex < c.orders.length ? c.orders[c.orderIndex].quantity : 0;
    if (c.orderIndex >= c.orders.length && ctx.queueIndex < ctx.level.customers.length) {
      const next = ctx.level.customers[ctx.queueIndex];
      const newSlot = pickArrivalSlot(ctx.level, customers, c, ctx.queueIndex);
      c.id = ctx.queueIndex++;
      c.pickupSlot = newSlot;
      c.orders = next.orders;
      c.orderIndex = 0;
      c.remaining = next.orders[0].quantity;
      served += serveAt(belt, customers, newSlot, ctx); // a matching dish already on that slot is taken at once
    }
  }
  return served;
}

export function place(state, col) {
  if (state.status !== 'playing') return state;
  const stack = state.stacks[col];
  if (!stack || stack.length === 0 || isColumnLocked(state, col)) return state;
  const n = state.belt.length;
  const { entranceSlot } = state.level;
  // The new dish always enters at the entrance; dishes already there are pushed ahead until the first free slot.
  let gap = -1;
  for (let d = 0; d < n; d++) {
    if (state.belt[(entranceSlot + d) % n] === null) { gap = d; break; }
  }
  if (gap === -1) return state;
  const belt = state.belt.slice();
  for (let d = gap; d > 0; d--) belt[(entranceSlot + d) % n] = belt[(entranceSlot + d - 1) % n];
  belt[entranceSlot] = stack[stack.length - 1];
  const stacks = state.stacks.slice();
  stacks[col] = stack.slice(0, -1);
  const customers = state.customers.map(c => ({ ...c }));
  const ctx = { level: state.level, queueIndex: state.queueIndex };
  let served = state.served;
  for (let d = gap; d >= 0; d--) served += serveAt(belt, customers, (entranceSlot + d) % n, ctx);
  const next = { ...state, belt, stacks, customers, served, queueIndex: ctx.queueIndex, moves: state.moves + 1, placementUsedThisTick: true };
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
  const ctx = { level: state.level, queueIndex: state.queueIndex };
  for (const c of customers) served += serveAt(belt, customers, c.pickupSlot, ctx);
  const next = {
    ...state, belt, customers, served, queueIndex: ctx.queueIndex, tick: state.tick + 1, placementUsedThisTick: false,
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

// Once every stack is empty nothing is left to decide, so the dishes still riding the belt are handed out directly:
// one per call, to a customer who wants it right now. Costs no belt ticks. Returns the same object when not applicable.
export function rush(state) {
  if (state.status !== 'playing' || state.stacks.some(s => s.length > 0)) return state;
  const count = state.customers.length;
  for (let j = 0; j < count; j++) {
    const k = (state.served + j) % count;
    const need = getCurrentNeed(state.customers[k]);
    if (!need) continue;
    const from = state.belt.indexOf(need.item);
    if (from === -1) continue;
    const belt = state.belt.slice();
    const customers = state.customers.map(c => ({ ...c }));
    const ctx = { level: state.level, queueIndex: state.queueIndex };
    const slot = customers[k].pickupSlot;
    belt[from] = null;
    const waiting = belt[slot]; // whatever happens to be passing this customer stays where it is
    belt[slot] = need.item;
    let served = state.served + serveAt(belt, customers, slot, ctx);
    if (waiting !== null) {
      belt[slot] = waiting;
      served += serveAt(belt, customers, slot, ctx);
    }
    const next = { ...state, belt, customers, served, queueIndex: ctx.queueIndex };
    if (served === state.level.totalDishes) next.status = 'won';
    return next;
  }
  return state;
}
