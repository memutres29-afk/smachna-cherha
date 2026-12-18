import { clampLevel } from './level.js';

// Speed rating: ticks used against the generator's own solution length (par).
// 3 stars: within 140% of par (160% with the chef upgrade), 2: within 200%, else 1.
export function starLimits(par, owned = []) {
  return { three: Math.floor(par * (owned.includes('chef') ? 1.6 : 1.4)), two: par * 2 };
}
export function starsFor({ ticks, par, owned = [] } = {}) {
  if (!Number.isFinite(ticks) || !Number.isFinite(par) || par <= 0) return 1;
  const lim = starLimits(par, owned);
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
