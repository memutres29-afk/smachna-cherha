import { createInitialState, place, advance, activeCountOf } from './sim.js?v=85f687a556';
import { MIN_PICKUP_GAP, minSlotsFor } from './shapes.js?v=85f687a556';

export function validateLevel(level) {
  const errors = [];
  if (!Array.isArray(level.stacks) || level.stacks.length !== 5) errors.push('level must have exactly 5 stacks');
  const stacks = level.stacks || [];
  const stackTotal = stacks.reduce((a, s) => a + s.length, 0);
  if (stackTotal !== level.totalDishes) errors.push(`stack total ${stackTotal} != totalDishes ${level.totalDishes}`);
  const need = new Map(), have = new Map();
  let orderTotal = 0;
  for (const c of level.customers) for (const order of c.orders) for (const o of order.extra ? [order, order.extra] : [order]) {
    orderTotal += o.quantity;
    need.set(o.item, (need.get(o.item) || 0) + o.quantity);
  }
  for (const s of stacks) for (const it of s) have.set(it, (have.get(it) || 0) + 1);
  if (orderTotal !== level.totalDishes) errors.push(`order total ${orderTotal} != totalDishes ${level.totalDishes}`);
  for (const it of new Set([...need.keys(), ...have.keys()])) {
    if ((need.get(it) || 0) !== (have.get(it) || 0)) errors.push(`item ${it}: orders ${need.get(it) || 0} != stacks ${have.get(it) || 0}`);
  }
  const active = activeCountOf(level);
  const slots = level.customers.slice(0, active).map(c => c.pickupSlot);
  if (level.slotCount < minSlotsFor(active)) errors.push('belt too short for the number of customers');
  slots.forEach((p, i) => {
    if (!Number.isInteger(p) || p < 0 || p >= level.slotCount) errors.push(`pickup slot ${p} out of range`);
    if (p === level.entranceSlot) errors.push(`pickup slot ${p} equals the entrance`);
    slots.forEach((q, j) => {
      if (j <= i) return;
      const d = Math.abs(p - q), gap = Math.min(d, level.slotCount - d);
      if (gap === 0) errors.push(`pickup slot ${p} is duplicated`);
      else if (gap < MIN_PICKUP_GAP) errors.push(`pickup slots ${p} and ${q} are closer than ${MIN_PICKUP_GAP}`);
    });
  });
  return errors;
}

// Each action is one tick: a column to place (>= 0) or -1 to wait; then the belt advances.
export function replay(level, solution) {
  let state = createInitialState(level);
  for (const action of solution) {
    if (action >= 0) state = place(state, action);
    state = advance(state);
    if (state.status !== 'playing') break;
  }
  return state;
}

export function replayWins(level, solution) {
  return replay(level, solution).status === 'won';
}
