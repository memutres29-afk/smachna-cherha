import { clampLevel } from './level.js';

// 3 stars: no Undo and no hints; 2: fewer than 5 Undo uses; 1: otherwise.
export function starsFor({ undos = 0, hints = 0 }) {
  if (undos === 0 && hints === 0) return 3;
  return undos < 5 ? 2 : 1;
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
