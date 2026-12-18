import { mulberry32 } from './rng.js?v=a057dbf329';
import { clampLevel } from './level.js?v=a057dbf329';
import { SHAPES, minSlotsFor } from './shapes.js?v=a057dbf329';

const BASE = [0.1, 0.25, 0.4, 0.55, 0.7, 0.15];
const UNLOCK = [['hidden', 5], ['locked', 9], ['timer', 13], ['short', 17]];

export function difficultyFor(n) {
  n = clampLevel(n);
  const p = (n - 1) % 6;
  const d = BASE[p] + 0.06 * Math.floor((n - 1) / 6);
  return Math.min(p === 5 ? 0.4 : 1, d); // rest levels stay calm however far the waves climb
}

export function totalDishesFor(n) {
  return Math.min(1000, 200 + 10 * (clampLevel(n) - 1));
}

export function customerCountFor(n) {
  return Math.min(8, 2 + Math.floor((clampLevel(n) - 1) / 5));
}

export function baseSlotCount(customerCount, d) {
  const [lo, hi] = customerCount <= 3 ? [12, 18] : customerCount <= 5 ? [18, 24] : [24, 30];
  return Math.max(minSlotsFor(customerCount), lo + Math.round((hi - lo) * d));
}

// From level 10 every fifth level is an event: bulk orders on the tens, a rush hour in between.
export function specialFor(n) {
  n = clampLevel(n);
  return n >= 10 && n % 5 === 0 ? (n % 10 === 0 ? 'picky' : 'rush') : 'none';
}

export function paramsFor(n) {
  n = clampLevel(n);
  const d = difficultyFor(n);
  const rest = n % 6 === 0;
  const rand = mulberry32(n * 104729 + 7);
  const customerCount = customerCountFor(n);
  // a new dish every third level, up to 10 (owner request), but no more than the guests can be asking about
  let kinds = Math.min(10, 4 + Math.floor((n - 1) / 3), customerCount + 4);
  if (rest) kinds = Math.max(4, kinds - 1);
  const shape = SHAPES[Math.floor(rand() * SHAPES.length)];
  const roll = rand();
  const pick = rand();
  const options = UNLOCK.filter(([, from]) => n >= from).map(([m]) => m);
  const special = specialFor(n);
  let modifier = 'none';
  if (!rest && special === 'none' && options.length && roll < 0.3 + 0.5 * d) modifier = options[Math.floor(pick * options.length)];
  const base = baseSlotCount(customerCount, d);
  const slotCount = modifier === 'short' ? Math.max(minSlotsFor(customerCount), Math.round(base * 0.85)) : base;
  return {
    totalDishes: totalDishesFor(n),
    customerCount,
    kinds,
    shape,
    slotCount: special === 'rush' ? Math.min(30, slotCount + 2) : slotCount,
    // 3x faster than TZ v3 (owner request), but never quicker than 200ms outside a rush
    tickMs: special === 'rush' ? Math.max(183, Math.round(Math.max(200, (900 - 350 * d) / 3) * 0.85)) : Math.max(200, Math.round((900 - 350 * d) / 3)),
    special,
    modifier,
    difficulty: d,
  };
}
