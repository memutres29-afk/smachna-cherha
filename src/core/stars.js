import { clampLevel } from './level.js';

// Speed rating: ticks used against the generator's own solution length (par).
// 3 stars: within 110% of par, 2: within 150%, 1: slower.
export function starsFor({ ticks, par, owned = [] } = {}) {
  if (!Number.isFinite(ticks) || !Number.isFinite(par) || par <= 0) return 1;
  if (ticks <= par * (owned.includes('chef') ? 1.25 : 1.1)) return 3;
  if (ticks <= par * 1.5) return 2;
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
