// A hand for a stuck player: after ASSIST_AFTER losses on one level the next attempts are 20% easier until it is won.
export const ASSIST_AFTER = 4;
export const isAssisted = (p, level) => ((p.fails || {})[level] || 0) >= ASSIST_AFTER;
export const recordLoss = (p, level) => ({ ...p, fails: { ...p.fails, [level]: ((p.fails || {})[level] || 0) + 1 } });
export const clearLosses = (p, level) => {
  const { [level]: _, ...fails } = p.fails || {};
  return { ...p, fails };
};
