import { clampLevel } from './level.js?v=c5f49f7848';
import { BELT_SPEED } from './difficulty.js?v=c5f49f7848';
import { skinPerk, decorPower } from './meta.js?v=c5f49f7848';

// Speed rating: ticks used against the generator's own solution length (par).
// 3 stars: within 140% of par (160% with the chef upgrade), 2: within 200%, else 1.
export function starLimits(par, owned = [], skin = 'default') {
  const three = 1.4 + decorPower(owned, 'chef') + (owned.includes('crown') ? 0.15 : 0) + (skinPerk(skin, owned).stars || 0);
  // limits are in belt steps, which are now shorter: scaled so a player's real time is unchanged
  return { three: Math.floor(par * three * BELT_SPEED + 1e-9), two: Math.floor(par * Math.max(2, three + 0.3) * BELT_SPEED + 1e-9) };
}
// The time bar: it drains from 1; a mark shows where 3★ becomes 2★, another where 2★ becomes 1★.
// One star has no time limit, so a short stub past the last mark stays.
const STUB = 0.14;
export function starTrack(limits, tick) {
  const total = limits.two / (1 - STUB);
  const at = t => (total - t) / total;
  return { fill: at(Math.min(tick, limits.two)), marks: [at(limits.three), at(limits.two)] };
}

export function starsFor({ ticks, par, owned = [], skin = 'default' } = {}) {
  if (!Number.isFinite(ticks) || !Number.isFinite(par) || par <= 0) return 1;
  const lim = starLimits(par, owned, skin);
  if (ticks <= lim.three) return 3;
  if (ticks <= lim.two) return 2;
  return 1;
}

export function recordWin(progress, level, stars) {
  const next = clampLevel(level + 1);
  const best = Math.max(progress.stars[level] || 0, stars);
  return {
    ...progress,
    stars: { ...progress.stars, [level]: best },
    currentLevel: Math.max(progress.currentLevel, next),
    maxUnlocked: Math.max(progress.maxUnlocked, next),
  };
}
