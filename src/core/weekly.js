// The restaurant of the week, opened by the Golden Spoon: five rounds, one reward.
import { THEMES } from './themes.js?v=dc990b14a9';
import { generateLevel } from './generator.js?v=dc990b14a9';

export const ROUNDS = 5, REWARD = 900;
const DAY_MS = 86400000;

export function weekInfo(today) {
  const day = Math.floor(Date.parse(today + 'T00:00:00Z') / DAY_MS) + 3; // 1970-01-01 was a Thursday
  const id = Math.floor(day / 7);
  return { id, themeId: THEMES[id % THEMES.length].id, daysLeft: 7 - (day % 7) };
}
export const weeklyDone = (p, today) => (p.weekly && p.weekly.id === weekInfo(today).id ? p.weekly.done : 0);

export function recordWeekly(p, today) {
  const done = weeklyDone(p, today);
  if (done >= ROUNDS) return { progress: p, reward: 0, done, newBelt: false };
  const next = done + 1, full = next === ROUNDS;
  const newBelt = full && !p.owned.includes('weekly');
  return {
    done: next, newBelt, reward: full ? REWARD : 0,
    progress: { ...p, weekly: { id: weekInfo(today).id, done: next }, coins: p.coins + (full ? REWARD : 0), owned: newBelt ? [...p.owned, 'weekly'] : p.owned },
  };
}

// Round 0..4 of this week, each a little harder than the one before.
export function weeklyLevel(today, round) {
  const { id, themeId } = weekInfo(today);
  return { ...generateLevel(21 + round * 3, { themeId, salt: id }), weekly: round + 1 };
}
