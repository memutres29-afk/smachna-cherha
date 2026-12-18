import { mulberry32, shuffle, randInt } from './rng.js?v=ed2f227733';
import { clampLevel } from './level.js?v=ed2f227733';
import { paramsFor, BELT_SPEED } from './difficulty.js?v=ed2f227733';
import { themeForLevel, THEMES } from './themes.js?v=ed2f227733';
import { createInitialState, place, advance, getNeeds } from './sim.js?v=ed2f227733';
import { validateLevel, replay } from './validation.js?v=ed2f227733';

export const GENERATOR_VERSION = 1;
const ATTEMPTS = 20;
const STACKS = 5;
const DISHES_PER_CUSTOMER = 18; // a customer leaves after ~18 dishes; the next arrives at a random free pickup slot

export function levelSeed(n) {
  return (clampLevel(n) * 7919 + GENERATOR_VERSION * 104729) >>> 0;
}

function pickPickupSlots(slotCount, customerCount, rand) {
  const span = Math.floor(slotCount / customerCount);
  const offset = randInt(rand, 1, Math.max(1, span - 1));
  return Array.from({ length: customerCount }, (_, k) => (offset + Math.floor((k * slotCount) / customerCount)) % slotCount);
}

// From level 2 on, some orders are big (8..14 of one dish) and some ask for two different dishes at once.
function makeOrder(left, pool, rand, fancy, picky) {
  const roll = rand(), first = randInt(rand, 0, pool.length - 1);
  if (fancy && roll < (picky ? 0.75 : 0.16) && left >= 8) return { item: pool[first], quantity: Math.min(randInt(rand, 8, 14), left) };
  if (fancy && roll < 0.5 && left >= 3 && pool.length > 1) {
    const other = (first + randInt(rand, 1, pool.length - 1)) % pool.length;
    const quantity = Math.min(randInt(rand, 1, 6), left - 1);
    return { item: pool[first], quantity, extra: { item: pool[other], quantity: Math.min(randInt(rand, 1, 6), left - quantity) } };
  }
  return { item: pool[first], quantity: Math.min(randInt(rand, 1, 4), left) };
}

function buildCustomers(total, customerCount, pool, slots, rand, fancy, picky) {
  const weights = Array.from({ length: customerCount }, () => 0.7 + rand() * 0.6);
  const sum = weights.reduce((a, b) => a + b, 0);
  const shares = weights.map(w => Math.floor((total * w) / sum));
  let rest = total - shares.reduce((a, b) => a + b, 0);
  for (let i = 0; rest > 0; i = (i + 1) % customerCount, rest--) shares[i]++;
  return shares.map((share, k) => {
    const orders = [];
    let left = share;
    while (left > 0) {
      const order = makeOrder(left, pool, rand, fancy, picky);
      orders.push(order);
      left -= order.quantity + (order.extra ? order.extra.quantity : 0);
    }
    return { pickupSlot: k < slots.length ? slots[k] : null, orders };
  });
}

// Plays the level on the real simulator with an endless feeder and records the placements.
function planPlay(base, rand) {
  const empty = () => [[], [], [], [], [-1]]; // the sentinel keeps "out of food" from firing during planning
  let state = createInitialState({ ...base, stacks: empty() });
  const placements = [], actions = [];
  const maxTicks = 60 * base.totalDishes + 2000;
  while (state.status === 'playing' && actions.length < maxTicks) {
    const demand = new Map();
    for (const c of state.customers) for (const need of getNeeds(c)) demand.set(need.item, (demand.get(need.item) || 0) + need.remaining);
    for (const it of state.belt) if (it !== null) demand.set(it, (demand.get(it) || 0) - 1);
    const candidates = [...demand.entries()].filter(([, d]) => d > 0).map(([it]) => it);
    let action = null;
    if (candidates.length) {
      const item = candidates[randInt(rand, 0, candidates.length - 1)];
      const feed = { ...state, stacks: [[item], [], [], [], [-1]] };
      const r = place(feed, 0);
      if (r !== feed) {
        placements.push({ item, servedBefore: state.served });
        action = placements.length - 1;
        state = { ...r, stacks: empty() };
      }
    }
    actions.push(action);
    state = advance(state);
  }
  return state.status === 'won' ? { placements, actions } : null;
}

function assignStacks(placements, lockedColumns, unlockAfter, rand) {
  const n = placements.length;
  const quota = Array.from({ length: STACKS }, (_, i) => Math.floor(n / STACKS) + (i < n % STACKS ? 1 : 0));
  const colOf = new Array(n);
  for (let i = 0; i < n; i++) {
    const open = [];
    for (let c = 0; c < STACKS; c++) {
      if (quota[c] > 0 && (!lockedColumns.includes(c) || placements[i].servedBefore >= unlockAfter)) open.push(c);
    }
    if (!open.length) return null;
    const total = open.reduce((a, c) => a + quota[c], 0);
    let roll = rand() * total, col = open[0];
    for (const c of open) { roll -= quota[c]; if (roll < 0) { col = c; break; } }
    colOf[i] = col;
    quota[col]--;
  }
  const stacks = Array.from({ length: STACKS }, () => []);
  for (let i = n - 1; i >= 0; i--) stacks[colOf[i]].push(placements[i].item); // first placed ends on top
  return { colOf, stacks };
}

function attemptBuild(n, params, theme, attempt, salt) {
  const seed = (levelSeed(n) + Math.imul(salt, 40503)) >>> 0;
  const rand = mulberry32((seed + attempt * 2654435761) >>> 0);
  const pool = shuffle(theme.foods.map((_, i) => i), rand).slice(0, params.kinds);
  const slots = pickPickupSlots(params.slotCount, params.customerCount, rand);
  const queueSize = Math.max(params.customerCount, Math.round(params.totalDishes / DISHES_PER_CUSTOMER));
  const customers = buildCustomers(params.totalDishes, queueSize, pool, slots, rand, n >= 2, params.special === 'picky');
  const base = {
    number: n, seed, generatorVersion: GENERATOR_VERSION, themeId: theme.id, shape: params.shape, slotCount: params.slotCount,
    activeCount: params.customerCount, entranceSlot: 0, maxEntryDistance: 5, tickMs: params.tickMs, totalDishes: params.totalDishes, customers,
    modifier: params.modifier, special: params.special || 'none', lockedColumns: [], unlockAfter: 0, timeLimitMs: null,
  };
  if (params.modifier === 'locked') {
    const count = rand() < 0.4 ? 2 : 1;
    base.lockedColumns = shuffle([0, 1, 2, 3, 4], rand).slice(0, count).sort();
    base.unlockAfter = Math.floor(params.totalDishes / 5);
  }
  const plan = planPlay({ ...base, lockedColumns: [] }, rand);
  if (!plan) return { errors: ['planner did not finish'] };
  const assigned = assignStacks(plan.placements, base.lockedColumns, base.unlockAfter, rand);
  if (!assigned) return { errors: ['could not assign stacks'] };
  const solution = plan.actions.map(a => (a === null ? -1 : assigned.colOf[a]));
  const level = { ...base, stacks: assigned.stacks };
  if (params.modifier === 'timer') level.timeLimitMs = Math.ceil(solution.length * params.tickMs * 4 * BELT_SPEED);
  const errors = validateLevel(level);
  if (errors.length) return { errors };
  if (replay(level, solution).status !== 'won') return { errors: ['replay did not win'] };
  return { level, solution };
}

function report(level, solution, attempts, errors) {
  const countsByItem = {};
  for (const s of level.stacks) for (const it of s) countsByItem[it] = (countsByItem[it] || 0) + 1;
  return {
    level: level.number, seed: level.seed, generatorVersion: GENERATOR_VERSION, totalDishes: level.totalDishes,
    customerCount: level.activeCount, totalCustomers: level.customers.length, itemTypes: Object.keys(countsByItem).length, shape: level.shape,
    slotCount: level.slotCount, tickMs: level.tickMs, modifiers: level.modifier,
    stackCounts: level.stacks.map(s => s.length),
    orderCounts: level.customers.map(c => c.orders.reduce((a, o) => a + o.quantity + (o.extra ? o.extra.quantity : 0), 0)),
    countsByItem, solutionFound: true, replayPassed: true, replayTicks: solution.length,
    generationAttempts: attempts, validationErrors: errors,
  };
}

// ease: a 20% slower belt with 20% more places. The dishes and orders stay the level's own.
const eased = p => ({ ...p, tickMs: Math.round(p.tickMs / 0.8), slotCount: Math.max(p.slotCount, Math.min(32, Math.round(p.slotCount * 1.2))) });

export function generateLevel(n, { themeId, salt = 0, ease = false } = {}) {
  n = clampLevel(n);
  const params = ease ? eased(paramsFor(n)) : paramsFor(n);
  const theme = (themeId && THEMES.find(t => t.id === themeId)) || themeForLevel(n);
  let errors = [], attempts = 0;
  const run = p => {
    for (let a = 0; a < ATTEMPTS; a++) {
      attempts++;
      const r = attemptBuild(n, p, theme, a, salt);
      if (r.level) return { ...r.level, solution: r.solution, report: report(r.level, r.solution, attempts, errors) };
      errors = r.errors;
    }
    return null;
  };
  const found = run(params);
  if (found) return ease ? { ...found, assisted: true } : found;
  const calm = { ...params, customerCount: 2, kinds: 3, shape: 'ring', slotCount: 12, modifier: 'none', tickMs: 900, difficulty: 0, special: 'none' };
  const fallback = run(calm);
  if (fallback) return fallback;
  throw new Error(`generateLevel: no valid level for ${n}: ${errors.join('; ')}`);
}
