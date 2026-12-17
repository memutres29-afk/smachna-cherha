import { mulberry32 } from './rng.js';
import { clampLevel } from './level.js';

const BASE = [0.1, 0.25, 0.4, 0.55, 0.7, 0.15];
const UNLOCK = [['hidden', 5], ['locked', 9], ['limit', 13], ['short', 17]];
const lerp = (a, b, d) => Math.round(a + (b - a) * d);

export function difficultyFor(n) {
  n = clampLevel(n);
  const p = (n - 1) % 6;
  const wave = Math.floor((n - 1) / 6);
  return Math.min(1, BASE[p] + 0.06 * wave);
}

export function paramsFor(n) {
  n = clampLevel(n);
  const d = difficultyFor(n);
  const rest = (n - 1) % 6 === 5;
  const rand = mulberry32(n);
  const options = UNLOCK.filter(([, from]) => n >= from).map(([m]) => m);
  let modifier = 'none';
  if (!rest && options.length && rand() < 0.3 + 0.5 * d) {
    modifier = options[Math.floor(rand() * options.length)];
  }
  return {
    columns: lerp(4, 7, d),
    kinds: lerp(3, 7, d),
    stackHeight: lerp(4, 6, d),
    customers: lerp(2, 4, d),
    ringSize: modifier === 'short' ? 6 : lerp(10, 8, d),
    totalOrders: lerp(5, 14, d),
    modifier,
    difficulty: d,
  };
}
