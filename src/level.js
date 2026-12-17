export const MAX_LEVEL = 1e6;

export function clampLevel(n) {
  return Number.isFinite(n) && n >= 1 ? Math.min(Math.floor(n), MAX_LEVEL) : 1;
}
