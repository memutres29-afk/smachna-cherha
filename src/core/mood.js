// How a guest looks while waiting: only cosmetics, the rules do not depend on it.
export const BORED_MS = 9000, SAD_MS = 18000;
export function moodFor({ idleMs, wanted }) {
  if (wanted) return 'want';
  return idleMs >= SAD_MS ? 'sad' : idleMs >= BORED_MS ? 'bored' : 'calm';
}
