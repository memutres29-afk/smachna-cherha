import { mulberry32, shuffle, randInt } from './rng.js';
import { clampLevel } from './level.js';
import { paramsFor } from './difficulty.js';
import { themeForLevel } from './themes.js';
import { createState, tap } from './sim.js';
import { solve } from './solver.js';

const ATTEMPTS = 30;

function candidate(n, params, rand, theme) {
  const { columns, kinds, stackHeight, customers, ringSize, totalOrders, modifier, difficulty: d } = params;
  const cells = columns * stackHeight;
  const cap = Math.floor(cells * (0.55 + 0.25 * d));
  const pool = shuffle(theme.foods.map((_, i) => i), rand).slice(0, kinds);
  const orders = Array.from({ length: totalOrders }, () => ({
    item: pool[randInt(rand, 0, pool.length - 1)],
    count: randInt(rand, 1, 3),
  }));
  let needed = orders.reduce((a, o) => a + o.count, 0);
  while (needed > cap) {
    const o = orders.find(x => x.count > 1);
    if (!o) break;
    o.count--; needed--;
  }
  const items = [];
  for (const o of orders) for (let i = 0; i < o.count; i++) items.push(o.item);
  while (items.length < cells) items.push(pool[randInt(rand, 0, pool.length - 1)]);
  const flat = shuffle(items, rand);
  const cols = Array.from({ length: columns }, (_, c) => flat.slice(c * stackHeight, (c + 1) * stackHeight));
  const level = {
    number: n, themeId: theme.id, columns: cols, ringSize, customerCount: customers, orders,
    modifier, movesLimit: null, lockedColumns: [], unlockAfter: 0,
  };
  if (modifier === 'locked') {
    const need = cols.map(c => c.filter(it => orders.some(o => o.item === it)).length);
    level.lockedColumns = [need.indexOf(Math.min(...need))];
    level.unlockAfter = Math.max(1, Math.floor(totalOrders / 3));
  }
  return level;
}

function tryParams(n, params, rand, theme) {
  for (let i = 0; i < ATTEMPTS; i++) {
    const level = candidate(n, params, rand, theme);
    const solution = solve(createState(level));
    if (!solution) continue;
    if (level.modifier === 'limit') level.movesLimit = solution.length + 2;
    const check = solution.reduce((s, m) => tap(s, m), createState(level));
    if (check.status === 'won') return { ...level, solution };
  }
  return null;
}

export function generateLevel(n) {
  n = clampLevel(n);
  const theme = themeForLevel(n);
  const rand = mulberry32(n * 7919);
  const base = paramsFor(n);
  let params = base;
  for (let step = 0; step < 6; step++) {
    const found = tryParams(n, params, rand, theme);
    if (found) return found;
    const d = Math.max(0, params.difficulty - 0.15);
    params = {
      ...params, difficulty: d, modifier: 'none',
      columns: Math.max(4, params.columns - 1), kinds: Math.max(3, params.kinds - 1),
      customers: Math.max(2, params.customers - 1), ringSize: Math.max(8, params.ringSize),
      totalOrders: Math.max(5, params.totalOrders - 2), stackHeight: Math.max(4, params.stackHeight - 1),
    };
  }
  throw new Error('generateLevel: could not produce a solvable level for ' + n);
}
